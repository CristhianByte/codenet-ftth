import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole, User } from '../users/user.entity';

@ApiTags('Reportes y Gráficos Estadísticos')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.TECNICO)
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('monthly')
  @ApiOperation({ summary: 'Obtener reporte detallado mensual de liquidación de instalaciones y materiales' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @ApiQuery({ name: 'tecnicoId', required: false, type: Number })
  getMonthlyReport(
    @Query('year') year?: string,
    @Query('month') month?: string,
    @Query('tecnicoId') tecnicoId?: string,
    @Req() req?: { user: User },
  ) {
    const usuario = (req as { user: User }).user;
    return this.reportsService.getMonthlyReport(
      year ? parseInt(year, 10) : undefined,
      month ? parseInt(month, 10) : undefined,
      [UserRole.ADMIN, UserRole.SUPERVISOR].includes(usuario.role as UserRole)
        ? tecnicoId
          ? parseInt(tecnicoId, 10)
          : undefined
        : usuario.id,
    );
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Obtener métricas y conjuntos de datos para gráficos estadísticos por mes o históricos' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @ApiQuery({ name: 'all', required: false, type: Boolean, description: 'true = sumar todos los meses (histórico)' })
  getStatistics(
    @Query('year') year?: string,
    @Query('month') month?: string,
    @Query('all') all?: string,
  ) {
    return this.reportsService.getStatistics(
      year ? parseInt(year, 10) : undefined,
      month ? parseInt(month, 10) : undefined,
      all === 'true' || all === '1',
    );
  }
}
