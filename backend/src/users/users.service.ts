import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepo.find({
      select: {
        id: true,
        nombre: true,
        apellidoPaterno: true,
        apellidoMaterno: true,
        username: true,
        correo: true,
        telefono: true,
        role: true,
        failedAttempts: true,
        lockUntil: true,
        isActive: true,
        createdAt: true,
      },
      order: { id: 'ASC' },
    });
  }

  async findTechnicians(): Promise<User[]> {
    return this.userRepo.find({
      where: { role: UserRole.TECNICO, isActive: true },
      select: {
        id: true,
        nombre: true,
        apellidoPaterno: true,
        apellidoMaterno: true,
        username: true,
      },
    });
  }

  async toggleActive(id: number): Promise<{ message: string; isActive: boolean }> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    user.isActive = !user.isActive;
    await this.userRepo.save(user);
    return {
      message: `Usuario ${user.isActive ? 'activado' : 'desactivado lógicamente'} con éxito`,
      isActive: user.isActive,
    };
  }

  async unlockUser(id: number): Promise<{ message: string }> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    user.failedAttempts = 0;
    user.lockUntil = null;
    await this.userRepo.save(user);
    return { message: `Cuenta de ${user.username} desbloqueada exitosamente` };
  }
}
