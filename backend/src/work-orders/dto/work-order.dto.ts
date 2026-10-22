import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventType, WorkOrderStatus } from '../work-order.entity';

export class CreateWorkOrderDto {
  @ApiProperty({ example: '345625067' })
  @IsString()
  @IsNotEmpty()
  numSolicitud: string;

  @ApiPropertyOptional({ example: '5525684' })
  @IsString()
  @IsOptional()
  idOt?: string;

  @ApiPropertyOptional({ example: '2051585' })
  @IsString()
  @IsOptional()
  idFtth?: string;

  @ApiPropertyOptional({ example: '2610717091' })
  @IsString()
  @IsOptional()
  loid?: string;

  @ApiProperty({ example: 'CRISPIN MAMANI CABALLERO' })
  @IsString()
  @IsNotEmpty()
  nombreCliente: string;

  @ApiPropertyOptional({ example: '68081134' })
  @IsString()
  @IsOptional()
  telefonoCliente?: string;

  @ApiProperty({ example: 'NUEVA_CONEXION', enum: EventType })
  @IsString()
  @IsNotEmpty()
  tipoEvento: string;

  @ApiPropertyOptional({ example: '2026-10-08' })
  @IsString()
  @IsOptional()
  fechaRecepcion?: string;

  @ApiPropertyOptional({ example: 'LA PAZ' })
  @IsString()
  @IsOptional()
  departamento?: string;

  @ApiPropertyOptional({ example: 'MURILLO' })
  @IsString()
  @IsOptional()
  provincia?: string;

  @ApiPropertyOptional({ example: 'EL ALTO' })
  @IsString()
  @IsOptional()
  ciudadLocalidad?: string;

  @ApiPropertyOptional({ example: 'ZONA PASANKERI, CALLE 7 DE AGOSTO, CASA 485' })
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiPropertyOptional({ example: 'FRENTE A LA IGLESIA ADVENTISTA' })
  @IsString()
  @IsOptional()
  referencia?: string;

  @ApiPropertyOptional({ example: 'OLT_CIUDAD_SATELITE_-_EL_ALTO' })
  @IsString()
  @IsOptional()
  nodoOlt?: string;

  @ApiPropertyOptional({ example: '6' })
  @IsString()
  @IsOptional()
  tarjetaOlt?: string;

  @ApiPropertyOptional({ example: '1-1-6-14' })
  @IsString()
  @IsOptional()
  puertoGpon?: string;

  @ApiPropertyOptional({ example: '110A' })
  @IsString()
  @IsOptional()
  cajaNap?: string;

  @ApiPropertyOptional({ example: '/1/6' })
  @IsString()
  @IsOptional()
  puertoNap?: string;

  @ApiPropertyOptional({ example: '110' })
  @IsString()
  @IsOptional()
  spliter?: string;

  @ApiPropertyOptional({ example: 'ZTE' })
  @IsString()
  @IsOptional()
  marcaOnt?: string;

  @ApiPropertyOptional({ example: 'F660' })
  @IsString()
  @IsOptional()
  modeloOnt?: string;

  @ApiPropertyOptional({ example: 'ZTEGC99214' })
  @IsString()
  @IsOptional()
  serieOnt?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsNumber()
  @IsOptional()
  cantidadStb?: number;

  @ApiPropertyOptional({ example: 'HOY', enum: WorkOrderStatus })
  @IsString()
  @IsOptional()
  estadoOt?: string;

  @ApiPropertyOptional({ example: 'NESTOR' })
  @IsString()
  @IsOptional()
  ayudante?: string;

  @ApiPropertyOptional({ example: 'Instalación completada sin novedades' })
  @IsString()
  @IsOptional()
  observaciones?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;
}

export class UpdateWorkOrderDto {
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
  tipoEvento?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  fechaRecepcion?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  referencia?: string;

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
  estadoOt?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ayudante?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  observaciones?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  tecnicoId?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  cantidadStb?: number;
}
