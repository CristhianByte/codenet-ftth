import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TelegramNotificationDto {
  @ApiProperty({ example: 'https://github.com/cristhianpaye/codenet-ftth' })
  @IsString()
  @IsNotEmpty()
  githubUrl: string;

  @ApiProperty({ example: 'https://codenet-bolivia.vercel.app' })
  @IsString()
  @IsNotEmpty()
  demoUrl: string;

  @ApiPropertyOptional({ example: 'Cristhian Ernesto Paye Luna' })
  @IsString()
  @IsOptional()
  nombreEstudiante?: string;

  @ApiPropertyOptional({ example: 'Proyecto Individual Final (60 pts)' })
  @IsString()
  @IsOptional()
  materia?: string;

  @ApiPropertyOptional({ example: 'Sistema de Liquidación y Control FTTH Entel' })
  @IsString()
  @IsOptional()
  comentarios?: string;

  @ApiPropertyOptional({ example: '123456789:ABCdefGHIjklMNOpqrs' })
  @IsString()
  @IsOptional()
  botToken?: string;

  @ApiPropertyOptional({ example: '987654321' })
  @IsString()
  @IsOptional()
  chatId?: string;
}
