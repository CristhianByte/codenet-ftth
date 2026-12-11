import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

const campo = (ejemplo: number) => ({ example: ejemplo });

export class UpdateMaterialDto {
  @ApiPropertyOptional(campo(0)) @IsNumber() @Min(0) @IsOptional() cintaAcero?: number;
  @ApiPropertyOptional(campo(0)) @IsNumber() @Min(0) @IsOptional() anillasGuia?: number;
  @ApiPropertyOptional(campo(0)) @IsNumber() @Min(0) @IsOptional() adaptadorCajaNap?: number;
  @ApiPropertyOptional(campo(4)) @IsNumber() @Min(0) @IsOptional() tensorDrop?: number;
  @ApiPropertyOptional(campo(90)) @IsNumber() @Min(0) @IsOptional() cableDrop?: number;
  @ApiPropertyOptional(campo(3.5)) @IsNumber() @Min(0) @IsOptional() cableCanal?: number;
  @ApiPropertyOptional(campo(0)) @IsNumber() @Min(0) @IsOptional() cableUtp?: number;
  @ApiPropertyOptional(campo(10)) @IsNumber() @Min(0) @IsOptional() grampas?: number;
  @ApiPropertyOptional(campo(4)) @IsNumber() @Min(0) @IsOptional() precintos?: number;
  @ApiPropertyOptional(campo(0)) @IsNumber() @Min(0) @IsOptional() evillas?: number;
  @ApiPropertyOptional(campo(1)) @IsNumber() @Min(0) @IsOptional() cintaAislante?: number;
  @ApiPropertyOptional(campo(0)) @IsNumber() @Min(0) @IsOptional() stbDecodificadores?: number;
  @ApiPropertyOptional(campo(1)) @IsNumber() @Min(0) @IsOptional() rosetaOptica?: number;
  @ApiPropertyOptional(campo(1)) @IsNumber() @Min(0) @IsOptional() patchCordScSc?: number;
  @ApiPropertyOptional(campo(1)) @IsNumber() @Min(0) @IsOptional() adaptadorAcDc?: number;
  @ApiPropertyOptional(campo(1)) @IsNumber() @Min(0) @IsOptional() patchCordUtp?: number;
  @ApiPropertyOptional(campo(2)) @IsNumber() @Min(0) @IsOptional() terminalSc?: number;
  @ApiPropertyOptional({ example: 'Materiales instalados según norma' }) @IsString() @IsOptional() observaciones?: string;
}

export const MATERIALES_DEFAULT: Record<string, number> = {
  cintaAcero: 0,
  anillasGuia: 0,
  adaptadorCajaNap: 0,
  tensorDrop: 0,
  cableDrop: 0,
  cableCanal: 0,
  cableUtp: 0,
  grampas: 0,
  precintos: 0,
  evillas: 0,
  cintaAislante: 0,
  stbDecodificadores: 0,
  rosetaOptica: 1,
  patchCordScSc: 1,
  adaptadorAcDc: 1,
  patchCordUtp: 1,
  terminalSc: 2,
};
