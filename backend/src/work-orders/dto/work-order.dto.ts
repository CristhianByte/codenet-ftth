import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventType, WorkOrderStatus } from '../work-order.entity';
import { UpdateMaterialDto } from '../../materials/dto/material.dto';

export class CreateWorkOrderDto {
  @ApiProperty({ example: '345625067' })
  @IsString()
  @IsNotEmpty()
  numeroSolicitud: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  idOt?: string;

  @ApiProperty({ example: '06/12/2026' })
  @IsString()
  @IsNotEmpty()
  fechaRecepcion: string;

  @ApiProperty({ enum: EventType })
  @IsEnum(EventType)
  tipoEvento: EventType;

  @ApiPropertyOptional({ example: 0 })
  @IsNumber()
  @IsOptional()
  cantidadStb?: number;

  @ApiPropertyOptional({ enum: WorkOrderStatus })
  @IsEnum(WorkOrderStatus)
  @IsOptional()
  estado?: WorkOrderStatus;

  @ApiProperty({ example: 'MARIA GOMEZ' })
  @IsString()
  @IsNotEmpty()
  nombreCliente: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  telefonoCliente?: string;

  @ApiPropertyOptional({ example: 'La Paz' })
  @IsString()
  @IsOptional()
  departamento?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  provincia?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  localidad?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  tecnico2Id?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  tecnico2Externo?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  createdByAdmin?: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  cajaNap?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  puertoNap?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  nodoOlt?: string;

  @ApiPropertyOptional({ example: 'ZTE' })
  @IsString()
  @IsOptional()
  equipoMarca?: string;

  @ApiPropertyOptional({ example: 'F6600P' })
  @IsString()
  @IsOptional()
  equipoModelo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  equipoSerie?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  observaciones?: string;

  @ApiPropertyOptional()
  @IsOptional()
  materiales?: UpdateMaterialDto;
}

export class UpdateWorkOrderDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  numeroSolicitud?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fechaRecepcion?: string;

  @ApiPropertyOptional({ enum: EventType })
  @IsEnum(EventType)
  @IsOptional()
  tipoEvento?: EventType;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  cantidadStb?: number;

  @ApiPropertyOptional({ enum: WorkOrderStatus })
  @IsEnum(WorkOrderStatus)
  @IsOptional()
  estado?: WorkOrderStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  nombreCliente?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  telefonoCliente?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  departamento?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  provincia?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  localidad?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  tecnico2Id?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  tecnico2Externo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  cajaNap?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  puertoNap?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  nodoOlt?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  equipoMarca?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  equipoModelo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  equipoSerie?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  observaciones?: string;

  @ApiPropertyOptional()
  @IsOptional()
  materiales?: UpdateMaterialDto;
}
