import { IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../user.entity';

export class UpdateProfileDto {
  @ApiPropertyOptional() @IsString() @IsOptional() name?: string;
  @ApiPropertyOptional() @IsEmail() @IsOptional() email?: string;
  @ApiPropertyOptional() @IsString() @IsOptional() phone?: string;
  @ApiPropertyOptional() @IsString() @IsOptional() location?: string;
  @ApiPropertyOptional() @IsString() @IsOptional() avatarUrl?: string;
  @ApiPropertyOptional({ example: 6.96 }) @IsNumber() @Min(0.01) @IsOptional() exchangeRate?: number;
}

export class CreateUserDto {
  @ApiProperty({ example: 'Nestor Paye' }) @IsString() @IsNotEmpty() name: string;
  @ApiProperty({ example: 'nestor.tecnico' }) @IsString() @IsNotEmpty() username: string;
  @ApiPropertyOptional() @IsEmail() @IsOptional() email?: string;
  @ApiProperty({ example: 'nestor123' }) @IsString() @IsNotEmpty() password: string;
  @ApiPropertyOptional({ enum: UserRole }) @IsEnum(UserRole) @IsOptional() role?: UserRole;
  @ApiPropertyOptional() @IsString() @IsOptional() phone?: string;
}
