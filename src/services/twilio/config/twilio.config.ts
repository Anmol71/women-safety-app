import { plainToInstance } from 'class-transformer';
import { IsNotEmpty, IsString, validateSync } from 'class-validator';

export class TwilioConfigOptions {
  @IsString()
  @IsNotEmpty()
  TWILIO_ACCOUNT_SID: string;

  @IsString()
  @IsNotEmpty()
  TWILIO_AUTH_TOKEN: string;

  @IsString()
  @IsNotEmpty()
  TWILIO_PHONE_NUMBER: string;

  static validate(config: TwilioConfigOptions): TwilioConfigOptions {
    const validated = plainToInstance(TwilioConfigOptions, config, {
      enableImplicitConversion: true,
    });
    const errors = validateSync(validated, { skipMissingProperties: false });
    if (errors.length > 0) {
      throw new Error(errors.toString());
    }
    return validated;
  }

  static configure(): TwilioConfigOptions {
    return TwilioConfigOptions.validate({
      TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID ?? '',
      TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN ?? '',
      TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER ?? '',
    } as TwilioConfigOptions);
  }
}
