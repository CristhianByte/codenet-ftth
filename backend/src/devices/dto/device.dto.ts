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

  @ApiPropertyOptional({ example: '2610717091' })
  @IsString()
  @IsOptional()
  loid?: string;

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
  @ApiProperty({ example: '344439933' })
  @IsString()
  @IsNotEmpty()
  numSolicitud: string;

  @ApiProperty({ example: 'ZTEGC8492018' })
  @IsString()
  @IsNotEmpty()
  numeroSerie: string;

  @ApiPropertyOptional({ description: 'Foto frontal en base64 o URL' })
  @IsString()
  @IsOptional()
  fotoFrontal?: string;

  @ApiPropertyOptional({ description: 'Foto posterior en base64 o URL' })
  @IsString()
  @IsOptional()
  fotoTrasera?: string;

  @ApiPropertyOptional({ description: 'Firma del cliente en base64' })
  @IsString()
  @IsOptional()
  firmaCliente?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;
}
