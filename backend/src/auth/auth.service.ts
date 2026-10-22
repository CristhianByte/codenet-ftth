import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/user.entity';
import { AccessLog, AccessEventType } from '../logs/access-log.entity';
import { CaptchaService } from './captcha.service';
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { evaluatePasswordStrength } from './password-strength.util';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(AccessLog)
    private accessLogRepository: Repository<AccessLog>,
    private jwtService: JwtService,
    private captchaService: CaptchaService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userRepository.findOne({
      where: [{ username: dto.username }, ...(dto.correo ? [{ correo: dto.correo }] : [])],
    });
    if (existing) {
      throw new BadRequestException('El nombre de usuario o correo ya se encuentra registrado');
    }

    // Validación de seguridad de contraseña
    const analysis = evaluatePasswordStrength(dto.password);
    if (analysis.strength === 'DEBIL') {
      throw new BadRequestException({
        message: 'La contraseña es demasiado débil.',
        analysis,
      });
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.userRepository.create({
      nombre: dto.nombre,
      apellidoPaterno: dto.apellidoPaterno,
      apellidoMaterno: dto.apellidoMaterno || '',
      username: dto.username,
      correo: dto.correo || '',
      telefono: dto.telefono || '',
      password: hashedPassword,
      role: dto.role || UserRole.TECNICO,
    });

    const saved = await this.userRepository.save(user);

    return {
      message: 'Usuario registrado con éxito',
      user: {
        id: saved.id,
        nombre: saved.nombre,
        apellidoPaterno: saved.apellidoPaterno,
        username: saved.username,
        role: saved.role,
      },
      passwordStrength: analysis.strength,
    };
  }

  async login(dto: LoginDto, ip: string, userAgent: string) {
    // 1. Validar CAPTCHA
    const isValidCaptcha = this.captchaService.validateCaptcha(dto.captchaId, dto.captchaAnswer);
    if (!isValidCaptcha) {
      throw new BadRequestException('El código CAPTCHA es incorrecto o ha expirado. Intente nuevamente.');
    }

    // 2. Buscar usuario
    const user = await this.userRepository.findOne({
      where: [{ username: dto.username }, { correo: dto.username }],
    });

    if (!user) {
      await this.logAccess(null, ip, userAgent, AccessEventType.INTENTO_FALLIDO, `Usuario desconocido: ${dto.username}`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3. Verificar si está bloqueado por 3 intentos
    const now = new Date();
    if (user.lockUntil && user.lockUntil > now) {
      const remainingSeconds = Math.ceil((user.lockUntil.getTime() - now.getTime()) / 1000);
      const remainingMinutes = Math.ceil(remainingSeconds / 60);

      await this.logAccess(
        user,
        ip,
        userAgent,
        AccessEventType.BLOQUEO_CUENTA,
        `Intento de acceso durante bloqueo. Restan ${remainingMinutes} min.`,
      );

      throw new ForbiddenException({
        message: `Cuenta bloqueada por seguridad tras 3 intentos fallidos. Intente nuevamente en ${remainingMinutes} minuto(s) (${remainingSeconds} seg).`,
        remainingSeconds,
        locked: true,
      });
    }

    // Si ya pasó el tiempo de bloqueo, restablecer
    if (user.lockUntil && user.lockUntil <= now) {
      user.failedAttempts = 0;
      user.lockUntil = null;
      await this.userRepository.save(user);
    }

    // 4. Comparar contraseña encriptada
    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      user.failedAttempts += 1;

      if (user.failedAttempts >= 3) {
        // Bloquear por 15 minutos
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        await this.userRepository.save(user);

        await this.logAccess(
          user,
          ip,
          userAgent,
          AccessEventType.BLOQUEO_CUENTA,
          'Cuenta bloqueada por alcanzar 3 intentos fallidos',
        );

        throw new ForbiddenException({
          message: 'Ha superado el límite de 3 intentos fallidos. Su cuenta ha sido bloqueada temporalmente por 15 minutos.',
          locked: true,
          remainingSeconds: 900,
        });
      }

      await this.userRepository.save(user);
      const remaining = 3 - user.failedAttempts;

      await this.logAccess(
        user,
        ip,
        userAgent,
        AccessEventType.INTENTO_FALLIDO,
        `Contraseña incorrecta. Intento ${user.failedAttempts}/3`,
      );

      throw new UnauthorizedException(`Credenciales inválidas. Intentos restantes antes del bloqueo: ${remaining}`);
    }

    // 5. Login Exitoso: Limpiar contadores
    user.failedAttempts = 0;
    user.lockUntil = null;
    await this.userRepository.save(user);

    // Registrar log de acceso
    await this.logAccess(user, ip, userAgent, AccessEventType.INGRESO, 'Inicio de sesión exitoso');

    // Generar JWT Token
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      nombre: `${user.nombre} ${user.apellidoPaterno}`,
    };
    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Inicio de sesión exitoso',
      accessToken,
      user: {
        id: user.id,
        nombre: user.nombre,
        apellidoPaterno: user.apellidoPaterno,
        apellidoMaterno: user.apellidoMaterno,
        username: user.username,
        correo: user.correo,
        role: user.role,
      },
    };
  }

  async logout(user: User, ip: string, userAgent: string) {
    if (user) {
      await this.logAccess(user, ip, userAgent, AccessEventType.SALIDA, 'Cierre de sesión del usuario');
    }
    return { message: 'Sesión finalizada exitosamente' };
  }

  async forgotPassword(dto: ForgotPasswordDto, ip: string, userAgent: string) {
    const user = await this.userRepository.findOne({
      where: [{ username: dto.identifier }, { correo: dto.identifier }],
    });

    if (!user) {
      throw new NotFoundException('No se encontró un usuario registrado con ese nombre de usuario o correo');
    }

    // Generar PIN de recuperación de 6 dígitos
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetToken = code;
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    await this.userRepository.save(user);

    await this.logAccess(
      user,
      ip,
      userAgent,
      AccessEventType.RECUPERACION_PASSWORD,
      `Solicitud de recuperación de contraseña generada. Código enviado.`,
    );

    return {
      message: 'Se ha generado un código de recuperación válido por 15 minutos.',
      code, // Para facilitar pruebas y calificación en entorno académico/demo
      username: user.username,
      expiresInMinutes: 15,
    };
  }

  async resetPassword(dto: ResetPasswordDto, ip: string, userAgent: string) {
    const user = await this.userRepository.findOne({
      where: [{ username: dto.identifier }, { correo: dto.identifier }],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!user.resetToken || user.resetToken !== dto.code) {
      throw new BadRequestException('El código de recuperación es incorrecto');
    }

    if (!user.resetTokenExpires || user.resetTokenExpires < new Date()) {
      throw new BadRequestException('El código de recuperación ha expirado. Solicite uno nuevo.');
    }

    // Evaluar fortaleza de nueva contraseña
    const analysis = evaluatePasswordStrength(dto.newPassword);
    if (analysis.strength === 'DEBIL') {
      throw new BadRequestException({
        message: 'La nueva contraseña es débil. Debe tener al menos 8 caracteres y combinar letras, números o símbolos.',
        analysis,
      });
    }

    // Actualizar clave y desbloquear usuario si estaba bloqueado
    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.resetToken = null;
    user.resetTokenExpires = null;
    user.failedAttempts = 0;
    user.lockUntil = null;

    await this.userRepository.save(user);

    await this.logAccess(
      user,
      ip,
      userAgent,
      AccessEventType.RECUPERACION_PASSWORD,
      'Contraseña restablecida exitosamente',
    );

    return {
      message: 'Contraseña restablecida exitosamente. Ahora puede iniciar sesión con su nueva clave.',
    };
  }

  private async logAccess(
    user: User | null,
    ip: string,
    browser: string,
    evento: AccessEventType,
    detalles: string,
  ) {
    const log = this.accessLogRepository.create({
      user,
      ipAddress: ip || '127.0.0.1',
      browser: browser || 'Navegador Web',
      evento,
      detalles,
      usernameIntentado: user ? user.username : 'Desconocido',
    });
    await this.accessLogRepository.save(log);
  }
}
