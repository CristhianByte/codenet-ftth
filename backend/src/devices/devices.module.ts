import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesService } from './devices.service';
import { DevicesController } from './devices.controller';
import { Device } from './device.entity';
import { User } from '../users/user.entity';
import { WorkOrder } from '../work-orders/work-order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Device, User, WorkOrder])],
  controllers: [DevicesController],
  providers: [DevicesService],
  exports: [DevicesService],
})
export class DevicesModule {}
