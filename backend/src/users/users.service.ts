import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './user.entity';
import { CreateUserDto, UpdateProfileDto } from './dto/user.dto';

const plano = (user: User) => {
  const partes = (user.name || '').trim().split(/\s+/);
  return {
    id: user.id,
    nombre: partes[0] || user.username,
    apellidoPaterno: partes.slice(1).join(' ') || '',
    username: user.username,
    correo: user.email || '',
    telefono: user.phone || '',
    ubicacion: user.location || '',
    role: user.role,
    exchangeRate: Number(user.exchangeRate),
    photo: user.avatarUrl || '',
    activo: user.isActive,
    failedAttempts: user.failedAttempts,
    lockUntil: user.lockUntil,
  };
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findAll() {
    const usuarios = await this.userRepo.find({ order: { id: 'ASC' } });
    return usuarios.map(plano);
  }

  async findTechnicians() {
    const tecnicos = await this.userRepo.find({
      where: { role: UserRole.TECNICO, isActive: true },
    });
    return tecnicos.map(plano);
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async updateProfile(id: number, dto: UpdateProfileDto) {
    const user = await this.findById(id);
    Object.assign(user, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.email !== undefined ? { email: dto.email } : {}),
      ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
      ...(dto.location !== undefined ? { location: dto.location } : {}),
      ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
      ...(dto.exchangeRate !== undefined ? { exchangeRate: dto.exchangeRate } : {}),
    });
    await this.userRepo.save(user);
    return plano(user);
  }

  async create(dto: CreateUserDto) {
    const existe = await this.userRepo.findOne({ where: { username: dto.username } });
    if (existe) throw new ConflictException('Ese usuario ya existe');
    const user = this.userRepo.create({
      name: dto.name,
      username: dto.username,
      email: dto.email || null,
      password: await bcrypt.hash(dto.password, 10),
      role: dto.role || UserRole.TECNICO,
      phone: dto.phone || null,
      location: null,
      avatarUrl: null,
      exchangeRate: 6.96,
      failedAttempts: 0,
      lockUntil: null,
      resetCode: null,
      resetCodeExpires: null,
      isActive: true,
    });
    return plano(await this.userRepo.save(user));
  }

  async toggleActive(id: number) {
    const user = await this.findById(id);
    user.isActive = !user.isActive;
    await this.userRepo.save(user);
    return { message: `Usuario ${user.isActive ? 'activado' : 'desactivado'}`, isActive: user.isActive };
  }

  async unlockUser(id: number) {
    const user = await this.findById(id);
    user.failedAttempts = 0;
    user.lockUntil = null;
    await this.userRepo.save(user);
    return { message: `Cuenta de ${user.username} desbloqueada` };
  }
}
