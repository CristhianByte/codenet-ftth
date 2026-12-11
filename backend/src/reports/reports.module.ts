import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { WorkOrder } from '../work-orders/work-order.entity';
import { Material } from '../materials/material.entity';
import { TariffsModule } from '../tariffs/tariffs.module';

@Module({
  imports: [TypeOrmModule.forFeature([WorkOrder, Material]), TariffsModule],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
