import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { CreateDeviceDto, InstallDeviceDto } from './dto/device.dto';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole } from '../users/user.entity';

@ApiTags('Almacén OYM - Inventario de Equipos (Android TV / Routers)')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.TECNICO)
@ApiBearerAuth()
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo equipo en el inventario' })
  create(@Body() dto: CreateDeviceDto) {
    return this.devicesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar inventario de equipos (filtro por tipo, estado, técnico)' })
  @ApiQuery({ name: 'tipoEquipo', required: false, enum: ['ONT_ROUTER', 'STB_ANDROID_TV'] })
  @ApiQuery({ name: 'estado', required: false, enum: ['ASIGNADO', 'INSTALADO', 'DEFECTUOSO'] })
  @ApiQuery({ name: 'tecnicoId', required: false, type: Number })
  findAll(
    @Query('tipoEquipo') tipoEquipo?: string,
    @Query('estado') estado?: string,
    @Query('tecnicoId') tecnicoId?: string,
  ) {
    return this.devicesService.findAll(
      tipoEquipo,
      estado,
      tecnicoId ? parseInt(tecnicoId, 10) : undefined,
    );
  }

  @Post('install')
  @ApiOperation({ summary: 'Instalar y activar equipo Android TV / Router en campo con fotos y firma' })
  installDevice(@Body() dto: InstallDeviceDto) {
    return this.devicesService.installDevice(dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Eliminación lógica de un equipo del inventario (Admin o Supervisor)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.devicesService.softDelete(id);
  }
}
