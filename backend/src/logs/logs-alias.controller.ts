import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LogsService } from './logs.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole } from '../users/user.entity';

@ApiTags('Auditoría - Logs de Acceso')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller(['logs', 'audit-logs'])
export class LogsAliasController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'GET /logs y /audit-logs: registros formateados, sin JOIN obligatorio' })
  findAll() {
    return this.logsService.findAll();
  }
}
