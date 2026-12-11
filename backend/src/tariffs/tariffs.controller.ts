import { Body, Controller, Get, Patch, Put, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TariffsService } from './tariffs.service';
import { UpdateTariffDto } from './dto/tariff.dto';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole } from '../users/user.entity';

@ApiTags('Tarifario y Precios')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('tariffs')
export class TariffsController {
  constructor(private readonly tariffsService: TariffsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener tarifas vigentes en Bs (sin tipo de cambio global)' })
  getTariffs() {
    return this.tariffsService.getView();
  }

  @Put()
  @Patch()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Actualizar tarifas globales (Admin o Supervisor)' })
  updateTariffs(@Body() dto: UpdateTariffDto) {
    return this.tariffsService.update(dto);
  }
}
