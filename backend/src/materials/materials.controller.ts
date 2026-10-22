import { Controller, Get, Put, Body, Param, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MaterialsService } from './materials.service';
import { UpdateMaterialDto } from './dto/material.dto';
import { JwtAuthGuard } from '../auth/guards';

@ApiTags('Materiales de Instalación')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('materials')
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Sumatoria total de materiales utilizados en el mes' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number })
  getSummary(@Query('year') year?: string, @Query('month') month?: string) {
    return this.materialsService.getMonthlySummary(
      year ? parseInt(year, 10) : undefined,
      month ? parseInt(month, 10) : undefined,
    );
  }

  @Get('work-order/:id')
  @ApiOperation({ summary: 'Obtener materiales de una orden de trabajo específica' })
  getByWorkOrder(@Param('id', ParseIntPipe) id: number) {
    return this.materialsService.findByWorkOrder(id);
  }

  @Put('work-order/:id')
  @ApiOperation({ summary: 'Actualizar materiales consumidos en una orden de trabajo' })
  updateByWorkOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMaterialDto,
  ) {
    return this.materialsService.updateByWorkOrder(id, dto);
  }
}
