import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { CaptchaService } from './captcha.service';
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './guards';
import { evaluatePasswordStrength } from './password-strength.util';

@ApiTags('Autenticación y Seguridad')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private captchaService: CaptchaService,
  ) {}

  @Get('captcha')
  @ApiOperation({ summary: 'Obtener un nuevo desafío CAPTCHA para el inicio de sesión' })
  @ApiResponse({ status: 200, description: 'Desafío generado' })
  getCaptcha() {
    return this.captchaService.generateCaptcha();
  }

  @Post('check-password-strength')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Evaluar fortaleza de contraseña (Débil, Intermedio, Fuerte)' })
  checkStrength(@Body('password') password: string) {
    return evaluatePasswordStrength(password || '');
  }

  @Post('register')
  @ApiOperation({ summary: 'Registrar un nuevo usuario con validación de contraseña encriptada' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión con validación de CAPTCHA y límite de 3 intentos' })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Desconocido';
    return this.authService.login(dto, ip, userAgent);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cerrar sesión y registrar evento de salida en AccessLog' })
  logout(@Req() req: any) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Desconocido';
    return this.authService.logout(req.user, ip, userAgent);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Solicitar código de recuperación de contraseña' })
  forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Desconocido';
    return this.authService.forgotPassword(dto, ip, userAgent);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restablecer contraseña usando código recibido' })
  resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Desconocido';
    return this.authService.resetPassword(dto, ip, userAgent);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener datos del usuario actualmente autenticado' })
  getProfile(@Req() req: any) {
    return {
      id: req.user.id,
      nombre: req.user.nombre,
      apellidoPaterno: req.user.apellidoPaterno,
      apellidoMaterno: req.user.apellidoMaterno,
      username: req.user.username,
      correo: req.user.correo,
      telefono: req.user.telefono,
      role: req.user.role,
    };
  }
}
