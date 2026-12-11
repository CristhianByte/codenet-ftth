import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { MaterialsService, UsuarioMateriales } from './materials.service';
import { UpdateMaterialDto } from './dto/material.dto';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole } from '../users/user.entity';

interface RequestConUsuario extends Request {
  user: UsuarioMateriales;
}

@ApiTags('Materiales de Instalación')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.TECNICO)
@ApiBearerAuth()
@Controller('materials')
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Sumatoria real de materiales por año/mes y técnico' })
  @ApiQuery({ name: 'anio', required: false, type: Number })
  @ApiQuery({ name: 'mes', required: false, type: Number })
  getSummary(
    @Query('anio') anio?: string,
    @Query('mes') mes?: string,
    @Query('tecnicoId') tecnicoId?: string,
    @Req() req?: RequestConUsuario,
  ) {
    return this.materialsService.getMonthlySummary(
      (req as RequestConUsuario).user,
      anio ? Number(anio) : undefined,
      mes ? Number(mes) : undefined,
      tecnicoId ? Number(tecnicoId) : undefined,
    );
  }

  @Get('work-order/:id')
  getByWorkOrder(@Param('id', ParseIntPipe) id: number) {
    return this.materialsService.findByWorkOrder(id);
  }

  @Put('work-order/:id')
  updateByWorkOrder(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMaterialDto) {
    return this.materialsService.updateByWorkOrder(id, dto);
  }
}
