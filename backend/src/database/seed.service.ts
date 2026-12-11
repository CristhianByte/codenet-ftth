import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/user.entity';
import { Tariff } from '../tariffs/tariff.entity';
import { DEFAULT_TARIFF } from '../tariffs/tariffs.service';
import { rescatarColumnasHistoricas } from './legacy-rescue';

/** Seeder real: crea usuarios y tarifas directamente en PostgreSQL al iniciar. */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Tariff)
    private tariffRepo: Repository<Tariff>,
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  async onApplicationBootstrap() {
    // Antes de sembrar, se rescatan valores históricos si aún existen columnas heredadas.
    await rescatarColumnasHistoricas(this.dataSource);
    await this.seedUsers();
    await this.seedTariffs();
  }

  private async seedUsers() {
    if ((await this.userRepo.count()) > 0) return;
    this.logger.log('🌱 Creando usuarios base de CodeNet FTTH en PostgreSQL...');

    const base = [
      { name: 'Administrador CodeNet', username: 'admin', password: 'admin123', role: UserRole.ADMIN, email: 'admin@codenet.bo' },
      { name: 'Nestor Paye', username: 'nestor.tecnico', password: 'nestor123', role: UserRole.TECNICO, email: 'nestor@codenet.bo' },
      { name: 'Cristhian Ernesto Paye Luna', username: 'cristhian.paye', password: 'cristian123', role: UserRole.TECNICO, email: 'cristhian@codenet.bo' },
      { name: 'Jorge Paye', username: 'jorge.paye', password: 'jorge123', role: UserRole.TECNICO, email: 'jorge@codenet.bo' },
    ];

    for (const datos of base) {
      const usuario = this.userRepo.create({
        name: datos.name,
        username: datos.username,
        email: datos.email,
        password: await bcrypt.hash(datos.password, 10),
        role: datos.role,
        phone: null,
        location: 'La Paz, Bolivia',
        avatarUrl: null,
        exchangeRate: 6.96,
        failedAttempts: 0,
        lockUntil: null,
        resetCode: null,
        resetCodeExpires: null,
        isActive: true,
      });
      await this.userRepo.save(usuario);
    }
    this.logger.log('✅ Usuarios base creados con contraseñas bcrypt.');
  }

  private async seedTariffs() {
    if ((await this.tariffRepo.count()) > 0) return;
    this.logger.log('🌱 Creando tarifario base en PostgreSQL...');
    await this.tariffRepo.save(this.tariffRepo.create({ id: 1, ...DEFAULT_TARIFF }));
    this.logger.log('✅ Tarifario base creado.');
  }
}
