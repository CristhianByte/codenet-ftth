import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, type DataSourceOptions } from 'typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// Entidades del Sistema
import { User } from './users/user.entity';
import { WorkOrder } from './work-orders/work-order.entity';
import { Material } from './materials/material.entity';
import { Device } from './devices/device.entity';
import { AccessLog } from './logs/access-log.entity';
import { Tariff } from './tariffs/tariff.entity';

// Módulos del Sistema
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorkOrdersModule } from './work-orders/work-orders.module';
import { MaterialsModule } from './materials/materials.module';
import { DevicesModule } from './devices/devices.module';
import { ReportsModule } from './reports/reports.module';
import { LogsModule } from './logs/logs.module';
import { TariffsModule } from './tariffs/tariffs.module';
import { SeedService } from './database/seed.service';
import { rescatarColumnasHistoricas } from './database/legacy-rescue';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5433),
        username: configService.get<string>('DB_USER', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'password'),
        database: configService.get<string>('DB_NAME', 'codenet_db'),
        // Neon requiere SSL; se activa con DB_SSL=true.
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
        entities: [User, WorkOrder, Material, Device, AccessLog, Tariff],
        // El rescue se ejecuta antes de synchronize en dataSourceFactory.
        synchronize: false,
      }),
      inject: [ConfigService],
      /**
       * Inicializa sin sincronizar, copia los datos históricos snake_case y
       * recién después aplica synchronize(). Nunca se borran tablas ni filas.
       */
      dataSourceFactory: async (options?: DataSourceOptions): Promise<DataSource> => {
        const opciones: DataSourceOptions = { ...(options as DataSourceOptions), synchronize: false };
        const dataSource = new DataSource(opciones);
        await dataSource.initialize();
        await rescatarColumnasHistoricas(dataSource);
        await dataSource.synchronize();
        return dataSource;
      },
    }),
    TypeOrmModule.forFeature([User, WorkOrder, Material, Device, AccessLog, Tariff]),
    AuthModule,
    UsersModule,
    WorkOrdersModule,
    MaterialsModule,
    DevicesModule,
    ReportsModule,
    LogsModule,
    TariffsModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService],
})
export class AppModule {}
