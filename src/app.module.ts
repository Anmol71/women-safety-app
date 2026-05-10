import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';

import { GlobalConfigProvider } from '@/config/global-config.provider';
import { ApiKeyMiddleware } from '@/middlewares/api-key.middleware';
import { CorrelationIdMiddleware } from '@/middlewares/correlation-id.middleware';
import { EmailModule } from '@/services/email/email.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { SafetyModule } from '@/gateways/safety/safety.module';

import { AuthController } from '@/routes/v1/auth/auth.controller';
import { AuthModule } from '@/routes/v1/auth/auth.module';
import { HealthController } from '@/routes/v1/health/health.controller';
import { HealthModule } from '@/routes/v1/health/health.module';
import { UsersController } from '@/routes/v1/users/users.controller';
import { UsersModule } from '@/routes/v1/users/users.module';
import { TrustedContactsController } from '@/routes/v1/trusted-contacts/trusted-contacts.controller';
import { TrustedContactsModule } from '@/routes/v1/trusted-contacts/trusted-contacts.module';
import { SosController } from '@/routes/v1/sos/sos.controller';
import { SosModule } from '@/routes/v1/sos/sos.module';
import { DangerZonesController } from '@/routes/v1/danger-zones/danger-zones.controller';
import { DangerZonesModule } from '@/routes/v1/danger-zones/danger-zones.module';
import { NotificationsController } from '@/routes/v1/notifications/notifications.controller';
import { NotificationsModule } from '@/routes/v1/notifications/notifications.module';
import { AdminController } from '@/routes/v1/admin/admin.controller';
import { AdminModule } from '@/routes/v1/admin/admin.module';

import { CorrelationIdContextMiddleWare } from './middlewares/correlation-id-context.middleware';
import { ApiExceptionModule } from './filters/api-exception/api-exception.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.THROTTLE_TTL ?? 60) * 1000,
        limit: Number(process.env.THROTTLE_LIMIT ?? 100),
      },
    ]),
    ApiExceptionModule,
    AuthModule,
    EmailModule,
    HealthModule,
    LoggerModule,
    UsersModule,
    TrustedContactsModule,
    SosModule,
    DangerZonesModule,
    NotificationsModule,
    AdminModule,
    SafetyModule,
  ],
  providers: [GlobalConfigProvider],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ApiKeyMiddleware)
      .forRoutes(
        AuthController,
        HealthController,
        UsersController,
        TrustedContactsController,
        SosController,
        DangerZonesController,
        NotificationsController,
        AdminController,
      );
    consumer
      .apply(CorrelationIdContextMiddleWare, CorrelationIdMiddleware)
      .forRoutes('*splat');
  }
}
