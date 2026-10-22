import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { WorkOrdersService } from './work-orders.service';
import { CreateWorkOrderDto, UpdateWorkOrderDto } from './dto/work-order.dto';
import { JwtAuthGuard } from '../auth/guards';

@ApiTags('Órdenes de Trabajo (OT)')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('work-orders')
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva Orden de Trabajo con cálculo automático de tarifas (Bs / USD)' })
  create(@Body() dto: CreateWorkOrderDto) {
    return this.workOrdersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar órdenes de trabajo con filtros (búsqueda, estado, técnico, eliminación lógica)' })
  @ApiQuery({ name: 'search', required: false, description: 'Buscar por solicitud o cliente' })
  @ApiQuery({ name: 'estadoOt', required: false, description: 'HOY, REZAGADA, FUTURA, COMPLETADA' })
  @ApiQuery({ name: 'tecnicoId', required: false, type: Number })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('search') search?: string,
    @Query('estadoOt') estadoOt?: string,
    @Query('tecnicoId') tecnicoId?: string,
    @Query('includeDeleted') includeDeleted?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workOrdersService.findAll({
      search,
      estadoOt,
      tecnicoId: tecnicoId ? parseInt(tecnicoId, 10) : undefined,
      includeDeleted: includeDeleted === 'true',
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 50,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de una Orden de Trabajo por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.workOrdersService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar datos de una Orden de Trabajo' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateWorkOrderDto) {
    return this.workOrdersService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminación lógica de una Orden de Trabajo (isActive = false)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.workOrdersService.softDelete(id);
  }

  @Patch(':id/restore')
  @ApiOperation({ summary: 'Restaurar una Orden de Trabajo eliminada lógicamente (isActive = true)' })
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.workOrdersService.restore(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Cambiar estado de la Orden (HOY, REZAGADA, EN_PROCESO, COMPLETADA)' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body('status') status: string) {
    return this.workOrdersService.updateStatus(id, status);
  }
}
