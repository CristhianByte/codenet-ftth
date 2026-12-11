import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards';
import { UserRole, User } from './user.entity';
import { CreateUserDto, UpdateProfileDto } from './dto/user.dto';

@ApiTags('Gestión de Usuarios')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Listar todos los usuarios del sistema (solo Admin)' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get('technicians')
  @ApiOperation({ summary: 'Listar técnicos activos para asignación de órdenes' })
  findTechnicians() {
    return this.usersService.findTechnicians();
  }

  @Patch('me')
  @ApiOperation({ summary: 'Actualizar perfil propio (foto, exchangeRate, datos)' })
  updateProfile(@Req() req: { user: User }, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, dto);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear usuario (solo Admin)' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id/toggle-active')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Activar o desactivar lógicamente un usuario' })
  toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.toggleActive(id);
  }

  @Patch(':id/unlock')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Desbloquear manualmente a un usuario con 3 intentos fallidos' })
  unlockUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.unlockUser(id);
  }
}
