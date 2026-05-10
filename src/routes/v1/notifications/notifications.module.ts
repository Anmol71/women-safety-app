import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/database/database.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [DatabaseModule, LoggerModule],
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
