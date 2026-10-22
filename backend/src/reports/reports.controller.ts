import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards';

@ApiTags('Reportes y Gráficos Estadísticos')
@UseGuards(JwtAuthGuard)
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
  ) {
    return this.reportsService.getMonthlyReport(
      year ? parseInt(year, 10) : undefined,
      month ? parseInt(month, 10) : undefined,
      tecnicoId ? parseInt(tecnicoId, 10) : undefined,
    );
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Obtener métricas y conjuntos de datos para gráficos estadísticos (Chart.js / SVG)' })
  getStatistics() {
    return this.reportsService.getStatistics();
  }
}
