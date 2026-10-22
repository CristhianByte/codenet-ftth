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

  @ApiProperty({ example: 'Admin123*' })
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
  @ApiProperty({ example: 'admin@codenet.bo' })
  @IsString()
  @IsNotEmpty()
  identifier: string; // username o correo
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  identifier: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'NuevaClaveSegura2026*' })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
