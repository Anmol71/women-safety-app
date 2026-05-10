import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { Environment } from '@/config/enums/environment.enum';

import { SequelizeConfigModule } from './config/sequelize-config.module';
import { SequelizeConfigProvider } from './config/sequelize-config.provider';
import { SequelizeConfigService } from './config/sequelize-config.service';
import { DangerZone } from './models/danger-zone.model';
import { Notification } from './models/notification.model';
import { OtpCode } from './models/otp-code.model';
import { SosAlert } from './models/sos-alert.model';
import { TrustedContact } from './models/trusted-contact.model';
import { User } from './models/user.model';
import { DangerZoneRepository } from './repositories/danger-zone/danger-zone.repository';
import { NotificationRepository } from './repositories/notification/notification.repository';
import { OtpCodeRepository } from './repositories/otp-code/otp-code.repository';
import { SosAlertRepository } from './repositories/sos-alert/sos-alert.repository';
import { TrustedContactRepository } from './repositories/trusted-contact/trusted-contact.repository';
import { UserRepository } from './repositories/users/user.repository';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [SequelizeConfigModule],
      inject: [SequelizeConfigService],
      useFactory: (sequelizeConfigService: SequelizeConfigService) => {
        const sequelizeConfig = sequelizeConfigService.getSequelizeConfig();
        const globalConfig = sequelizeConfigService.getGlobalConfig();

        return {
          dialect: sequelizeConfig.DATABASE_DIALECT,
          database: sequelizeConfig.DATABASE_NAME,
          host: sequelizeConfig.DATABASE_HOST,
          port: sequelizeConfig.DATABASE_PORT,
          username: sequelizeConfig.DATABASE_USERNAME,
          password: sequelizeConfig.DATABASE_PASSWORD,
          logging:
            globalConfig.NODE_ENV === Environment.Development
              ? console.log
              : false,
          autoLoadModels: true,
          synchronize: false,
          pool: {
            acquire: 10_000,
            max: 20,
            min: 1,
          },
        };
      },
    }),
    SequelizeModule.forFeature([
      User,
      OtpCode,
      TrustedContact,
      SosAlert,
      DangerZone,
      Notification,
    ]),
  ],
  providers: [
    SequelizeConfigProvider,
    UserRepository,
    OtpCodeRepository,
    TrustedContactRepository,
    SosAlertRepository,
    DangerZoneRepository,
    NotificationRepository,
  ],
  exports: [
    UserRepository,
    OtpCodeRepository,
    TrustedContactRepository,
    SosAlertRepository,
    DangerZoneRepository,
    NotificationRepository,
  ],
})
export class DatabaseModule {}
