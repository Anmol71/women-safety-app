import { Module } from '@nestjs/common';
import { TwilioConfigProvider } from './twilio-config.provider';
import { TwilioConfigOptions } from './twilio.config';

@Module({
  providers: [TwilioConfigProvider],
  exports: [TwilioConfigOptions],
})
export class TwilioConfigModule {}
