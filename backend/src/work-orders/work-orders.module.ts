import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkOrdersService } from './work-orders.service';
import { WorkOrdersController } from './work-orders.controller';
import { WorkOrder } from './work-order.entity';
import { Material } from '../materials/material.entity';
import { User } from '../users/user.entity';
import { TariffsModule } from '../tariffs/tariffs.module';

@Module({
  imports: [TypeOrmModule.forFeature([WorkOrder, Material, User]), TariffsModule],
  controllers: [WorkOrdersController],
  providers: [WorkOrdersService],
  exports: [WorkOrdersService],
})
export class WorkOrdersModule {}
