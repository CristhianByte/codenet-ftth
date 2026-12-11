import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { WorkOrdersService, UsuarioSesion } from './work-orders.service';
import { CreateWorkOrderDto, UpdateWorkOrderDto } from './dto/work-order.dto';
import { WorkOrderStatus } from './work-order.entity';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole } from '../users/user.entity';

interface RequestConUsuario extends Request {
  user: UsuarioSesion;
}

@ApiTags('Órdenes de Trabajo (OT)')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.TECNICO)
@ApiBearerAuth()
@Controller('work-orders')
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear orden con idOt correlativo por técnico/mes y tarifa real' })
  create(@Body() dto: CreateWorkOrderDto, @Req() req: RequestConUsuario) {
    return this.workOrdersService.create(dto, req.user);
  }

  @Get('anios')
  @ApiOperation({ summary: 'Años disponibles según rol' })
  anios(@Req() req: RequestConUsuario) {
    return this.workOrdersService.aniosDisponibles(req.user);
  }

  @Get('next-id')
  @ApiOperation({ summary: 'Correlativo mensual del técnico (MAX idOt + 1) calculado en servidor' })
  async siguienteIdOt(
    @Query('tecnicoId', ParseIntPipe) tecnicoId: number,
    @Query('fecha') fecha: string,
  ) {
    return { idOt: await this.workOrdersService.siguienteIdOt(tecnicoId, fecha) };
  }

  @Get()
  @ApiOperation({ summary: 'Listar órdenes (técnico ve solo las suyas; admin filtra por técnico/año/mes)' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'estado', required: false })
  @ApiQuery({ name: 'tecnicoId', required: false, type: Number })
  @ApiQuery({ name: 'anio', required: false, type: Number })
  @ApiQuery({ name: 'mes', required: false, type: Number })
  findAll(
    @Query('search') search?: string,
    @Query('estado') estado?: string,
    @Query('tecnicoId') tecnicoId?: string,
    @Query('anio') anio?: string,
    @Query('mes') mes?: string,
    @Query('includeDeleted') includeDeleted?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Req() req?: RequestConUsuario,
  ) {
    return this.workOrdersService.findAll(
      {
        search,
        estado,
        tecnicoId: tecnicoId ? Number(tecnicoId) : undefined,
        anio: anio ? Number(anio) : undefined,
        mes: mes ? Number(mes) : undefined,
        includeDeleted: includeDeleted === 'true',
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 100,
      },
      (req as RequestConUsuario).user,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: RequestConUsuario) {
    return this.workOrdersService.findOne(id, req.user);
  }

  @Put(':id')
  @Patch(':id')
  @ApiOperation({ summary: 'Editar orden (403 si el solicitante es ADMIN)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWorkOrderDto,
    @Req() req: RequestConUsuario,
  ) {
    return this.workOrdersService.update(id, dto, req.user);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: RequestConUsuario) {
    return this.workOrdersService.softDelete(id, req.user);
  }

  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number, @Req() req: RequestConUsuario) {
    return this.workOrdersService.restore(id, req.user);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: WorkOrderStatus,
    @Req() req: RequestConUsuario,
  ) {
    return this.workOrdersService.updateStatus(id, estado, req.user);
  }
}
