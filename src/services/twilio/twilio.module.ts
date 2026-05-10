import { Module } from '@nestjs/common';
import { LoggerModule } from '@/services/logger/logger.module';
import { TwilioConfigModule } from './config/twilio-config.module';
import { TwilioService } from './twilio.service';

@Module({
  imports: [TwilioConfigModule, LoggerModule],
  providers: [TwilioService],
  exports: [TwilioService],
})
export class TwilioModule {}
