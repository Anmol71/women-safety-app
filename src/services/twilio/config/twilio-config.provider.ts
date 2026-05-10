import { Provider } from '@nestjs/common';
import { TwilioConfigOptions } from './twilio.config';

export const TwilioConfigProvider: Provider = {
  provide: TwilioConfigOptions,
  useFactory: () => TwilioConfigOptions.configure(),
};
