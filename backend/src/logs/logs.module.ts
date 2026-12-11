import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogsService } from './logs.service';
import { LogsController } from './logs.controller';
import { LogsAliasController } from './logs-alias.controller';
import { AccessLog } from './access-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AccessLog])],
  controllers: [LogsController, LogsAliasController],
  providers: [LogsService],
  exports: [LogsService],
})
export class LogsModule {}
