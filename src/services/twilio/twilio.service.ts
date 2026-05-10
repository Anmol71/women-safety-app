import { Injectable } from '@nestjs/common';
import { Twilio } from 'twilio';

import { LoggerService } from '@/services/logger/logger.service';
import { TwilioConfigOptions } from './config/twilio.config';

@Injectable()
export class TwilioService {
  private readonly client: Twilio;

  constructor(
    private readonly twilioConfig: TwilioConfigOptions,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(TwilioService.name);
    this.client = new Twilio(
      twilioConfig.TWILIO_ACCOUNT_SID,
      twilioConfig.TWILIO_AUTH_TOKEN,
    );
  }

  async sendSms(to: string, body: string): Promise<void> {
    try {
      await this.client.messages.create({
        body,
        from: this.twilioConfig.TWILIO_PHONE_NUMBER,
        to,
      });
      this.loggerService.log('SMS sent successfully', { to });
    } catch (error) {
      this.loggerService.error('Failed to send SMS', error as Error, { to });
    }
  }
}
