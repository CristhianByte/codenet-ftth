import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MaterialsService } from './materials.service';
import { MaterialsController } from './materials.controller';
import { Material } from './material.entity';
import { WorkOrder } from '../work-orders/work-order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Material, WorkOrder])],
  controllers: [MaterialsController],
  providers: [MaterialsService],
  exports: [MaterialsService],
})
export class MaterialsModule {}
