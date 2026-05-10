import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/database/database.module';
import { SafetyModule } from '@/gateways/safety/safety.module';
import { EmailModule } from '@/services/email/email.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { TwilioModule } from '@/services/twilio/twilio.module';
import { SosController } from './sos.controller';
import { SosService } from './sos.service';

@Module({
  imports: [
    DatabaseModule,
    SafetyModule,
    TwilioModule,
    EmailModule,
    LoggerModule,
  ],
  controllers: [SosController],
  providers: [SosService],
})
export class SosModule {}
