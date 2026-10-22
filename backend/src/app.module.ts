import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// Entidades del Sistema
import { User } from './users/user.entity';
import { WorkOrder } from './work-orders/work-order.entity';
import { Material } from './materials/material.entity';
import { Device } from './devices/device.entity';
import { AccessLog } from './logs/access-log.entity';

// Módulos del Sistema
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorkOrdersModule } from './work-orders/work-orders.module';
import { MaterialsModule } from './materials/materials.module';
import { DevicesModule } from './devices/devices.module';
import { AiAgentModule } from './ai-agent/ai-agent.module';
import { ReportsModule } from './reports/reports.module';
import { LogsModule } from './logs/logs.module';
import { TelegramModule } from './telegram/telegram.module';
import { SeedService } from './database/seed.service';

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
        entities: [User, WorkOrder, Material, Device, AccessLog],
        synchronize: true, // Actualización automática del esquema en desarrollo
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([User, WorkOrder, Material, Device, AccessLog]),
    AuthModule,
    UsersModule,
    WorkOrdersModule,
    MaterialsModule,
    DevicesModule,
    AiAgentModule,
    ReportsModule,
    LogsModule,
    TelegramModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService],
})
export class AppModule {}
