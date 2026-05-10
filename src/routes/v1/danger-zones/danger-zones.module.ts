import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/database/database.module';
import { SafetyModule } from '@/gateways/safety/safety.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { DangerZonesController } from './danger-zones.controller';
import { DangerZonesService } from './danger-zones.service';

@Module({
  imports: [DatabaseModule, SafetyModule, LoggerModule],
  controllers: [DangerZonesController],
  providers: [DangerZonesService],
})
export class DangerZonesModule {}
