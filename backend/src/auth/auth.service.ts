import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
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

const ALIAS: Record<string, string> = {
  nestor: 'nestor.tecnico',
  cristian: 'cristhian.paye',
  cristhian: 'cristhian.paye',
  jorge: 'jorge.paye',
};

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
    const existe = await this.userRepository.findOne({
      where: [{ username: dto.username }, ...(dto.correo ? [{ email: dto.correo }] : [])],
    });
    if (existe) throw new BadRequestException('El usuario o correo ya está registrado');

    const analisis = evaluatePasswordStrength(dto.password);
    if (analisis.strength === 'DEBIL') {
      throw new BadRequestException({ message: 'La contraseña es demasiado débil', analisis });
    }

    const user = this.userRepository.create({
      name: `${dto.nombre} ${dto.apellidoPaterno || ''}`.trim(),
      username: dto.username,
      email: dto.correo || null,
      phone: dto.telefono || null,
      location: null,
      avatarUrl: null,
      password: await bcrypt.hash(dto.password, 10),
      role: dto.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.TECNICO,
      exchangeRate: 6.96,
      failedAttempts: 0,
      lockUntil: null,
      resetCode: null,
      resetCodeExpires: null,
      isActive: true,
    });
    const guardado = await this.userRepository.save(user);
    await this.logAccess(
      guardado,
      '127.0.0.1',
      'Registro',
      AccessEventType.REGISTRO_USUARIO,
      `Nueva cuenta registrada: ${guardado.username}`,
    );

    return {
      message: 'Usuario registrado con éxito',
      user: { id: guardado.id, username: guardado.username, role: guardado.role },
      passwordStrength: analisis.strength,
    };
  }

  async login(dto: LoginDto, ip: string, userAgent: string) {
    if (!this.captchaService.validateCaptcha(dto.captchaId, dto.captchaAnswer)) {
      throw new BadRequestException('Respuesta del CAPTCHA incorrecta');
    }

    const identificado = (dto.username || '').trim().toLowerCase();
    const usuario = ALIAS[identificado] || identificado;
    const user = await this.userRepository.findOne({
      where: [
        { username: usuario },
        { email: identificado },
      ],
    });
    if (!user) {
      await this.logAccess(null, ip, userAgent, AccessEventType.INTENTO_FALLIDO, `Usuario desconocido: ${dto.username}`);
      throw new UnauthorizedException('Credenciales incorrectas o usuario inactivo');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Credenciales incorrectas o usuario inactivo');
    }

    const ahora = new Date();
    if (user.lockUntil && user.lockUntil > ahora) {
      const restantes = Math.ceil((user.lockUntil.getTime() - ahora.getTime()) / 1000);
      throw new ForbiddenException({
        message: `Sistema bloqueado por seguridad. Intente nuevamente en ${restantes}s`,
        remainingSeconds: restantes,
        locked: true,
      });
    }
    if (user.lockUntil && user.lockUntil <= ahora) {
      user.failedAttempts = 0;
      user.lockUntil = null;
    }

    const coincide = await bcrypt.compare(dto.password, user.password);
    if (!coincide) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;
      if (user.failedAttempts >= 3) {
        user.lockUntil = new Date(Date.now() + 30 * 1000);
        await this.userRepository.save(user);
        await this.logAccess(
          user,
          ip,
          userAgent,
          AccessEventType.BLOQUEO_CUENTA,
          'Bloqueo de 30 s tras 3 intentos fallidos',
        );
        throw new ForbiddenException({
          message: 'Sistema bloqueado por seguridad. Intente nuevamente en 30s',
          remainingSeconds: 30,
          locked: true,
        });
      }
      await this.userRepository.save(user);
      await this.logAccess(
        user,
        ip,
        userAgent,
        AccessEventType.INTENTO_FALLIDO,
        `Contraseña incorrecta (${user.failedAttempts}/3)`,
      );
      throw new UnauthorizedException('Credenciales incorrectas o usuario inactivo');
    }

    user.failedAttempts = 0;
    user.lockUntil = null;
    await this.userRepository.save(user);
    await this.logAccess(user, ip, userAgent, AccessEventType.INGRESO, 'Inicio de sesión exitoso');

    const accessToken = this.jwtService.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
    });

    return {
      message: 'Inicio de sesión exitoso',
      accessToken,
      user: this.perfilPlano(user),
    };
  }

  perfilPlano(user: User) {
    const partes = (user.name || '').trim().split(/\s+/);
    return {
      id: user.id,
      nombre: partes[0] || user.username,
      apellidoPaterno: partes.slice(1).join(' ') || '',
      username: user.username,
      correo: user.email || '',
      telefono: user.phone || '',
      ubicacion: user.location || '',
      role: user.role,
      exchangeRate: Number(user.exchangeRate),
      photo: user.avatarUrl || '',
      activo: user.isActive,
    };
  }

  async logout(user: User, ip: string, userAgent: string) {
    if (user) {
      await this.logAccess(user, ip, userAgent, AccessEventType.SALIDA, 'Cierre de sesión');
    }
    return { message: 'Sesión finalizada' };
  }

  async forgotPassword(dto: ForgotPasswordDto, ip: string, userAgent: string) {
    const identificador = dto.identifier.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: [{ username: ALIAS[identificador] || identificador }, { email: identificador }],
    });
    if (!user) throw new NotFoundException('No existe ese usuario o correo');

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetCode = codigo;
    user.resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000);
    await this.userRepository.save(user);
    await this.logAccess(
      user,
      ip,
      userAgent,
      AccessEventType.RECUPERACION_PASSWORD,
      `Código de verificación generado para ${user.username}`,
    );
    return {
      message: 'Código de 6 dígitos generado',
      code: codigo,
      username: user.username,
      expiresInMinutes: 15,
    };
  }

  async resetPassword(dto: ResetPasswordDto, ip: string, userAgent: string) {
    const identificador = dto.identifier.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: [{ username: ALIAS[identificador] || identificador }, { email: identificador }],
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    if (!user.resetCode || user.resetCode !== dto.code) {
      throw new BadRequestException('El código de verificación es incorrecto');
    }
    if (!user.resetCodeExpires || user.resetCodeExpires < new Date()) {
      throw new BadRequestException('El código expiró. Solicite uno nuevo.');
    }
    const analisis = evaluatePasswordStrength(dto.newPassword);
    if (analisis.strength === 'DEBIL') {
      throw new BadRequestException({ message: 'La contraseña es débil', analisis });
    }

    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.resetCode = null;
    user.resetCodeExpires = null;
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
    return { message: 'Contraseña actualizada. Ingrese con su nueva clave.' };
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
      browser: browser || 'Navegador',
      evento,
      detalles,
      usernameIntentado: user ? user.username : 'Desconocido',
    });
    await this.accessLogRepository.save(log);
  }
}
