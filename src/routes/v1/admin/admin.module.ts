import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/database/database.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [DatabaseModule, LoggerModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
