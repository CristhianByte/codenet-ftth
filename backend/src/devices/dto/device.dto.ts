import { IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeviceType, DeviceStatus } from '../device.entity';

export class CreateDeviceDto {
  @ApiProperty({ example: 'STB_ANDROID_TV', enum: DeviceType })
  @IsString()
  @IsNotEmpty()
  tipoEquipo: string;

  @ApiProperty({ example: 'ZTE' })
  @IsString()
  @IsNotEmpty()
  marca: string;

  @ApiProperty({ example: 'B866V2' })
  @IsString()
  @IsNotEmpty()
  modelo: string;

  @ApiProperty({ example: 'ZTEGC8492018' })
  @IsString()
  @IsNotEmpty()
  numeroSerie: string;

  @ApiPropertyOptional({ example: '00:1A:2B:3C:4D:5E' })
  @IsString()
  @IsOptional()
  macAddress?: string;

  @ApiPropertyOptional({ example: 'ASIGNADO', enum: DeviceStatus })
  @IsString()
  @IsOptional()
  estado?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;
}

export class InstallDeviceDto {
  @ApiPropertyOptional({ example: '344439933' })
  @IsString()
  @IsOptional()
  numSolicitud?: string;

  @ApiPropertyOptional({ example: '344439933', description: 'Alias de numSolicitud' })
  @IsString()
  @IsOptional()
  numeroSolicitud?: string;

  @ApiProperty({ example: 'ZTEGC8492018' })
  @IsString()
  @IsNotEmpty()
  numeroSerie: string;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;
}
