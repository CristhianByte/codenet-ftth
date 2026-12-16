import { IsNotEmpty, IsString, MinLength, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Cristhian' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'Paye' })
  @IsString()
  @IsNotEmpty()
  apellidoPaterno: string;

  @ApiPropertyOptional({ example: 'Luna' })
  @IsString()
  @IsOptional()
  apellidoMaterno?: string;

  @ApiProperty({ example: 'cristhian.paye' })
  @IsString()
  @IsNotEmpty()
  username: string;

  /** Correo electrónico obligatorio y validado (formato + registros MX). */
  @ApiProperty({ example: 'cristhian@codenet.bo' })
  @IsEmail({}, { message: 'El correo electrónico no tiene un formato válido' })
  @IsNotEmpty()
  email: string;

  /** Alias conservado para clientes anteriores. */
  @ApiPropertyOptional({ example: 'cristhian@codenet.bo' })
  @IsEmail()
  @IsOptional()
  correo?: string;

  @ApiPropertyOptional({ example: '71234567' })
  @IsString()
  @IsOptional()
  telefono?: string;

  @ApiProperty({ example: 'Codenet2026*' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ example: 'TECNICO', enum: ['ADMIN', 'SUPERVISOR', 'TECNICO'] })
  @IsString()
  @IsOptional()
  role?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'admin123' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'uuid-captcha-id' })
  @IsString()
  @IsNotEmpty()
  captchaId: string;

  @ApiProperty({ example: '15' })
  @IsString()
  @IsNotEmpty()
  captchaAnswer: string;
}

export class ForgotPasswordDto {
  /** Correo registrado al que se enviará el PIN. */
  @ApiProperty({ example: 'cristhian@codenet.bo' })
  @IsEmail({}, { message: 'Ingrese un correo electrónico válido' })
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  identifier?: string;
}

export class ResetPasswordDto {
  @ApiPropertyOptional({ example: 'cristhian@codenet.bo' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: 'cristhian.paye' })
  @IsString()
  @IsOptional()
  identifier?: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'NuevaClaveSegura2026*' })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
