import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/database/database.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { TrustedContactsController } from './trusted-contacts.controller';
import { TrustedContactsService } from './trusted-contacts.service';

@Module({
  imports: [DatabaseModule, LoggerModule],
  controllers: [TrustedContactsController],
  providers: [TrustedContactsService],
  exports: [TrustedContactsService],
})
export class TrustedContactsModule {}
