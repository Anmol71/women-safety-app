import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthorizationModule } from '@/services/authorization/authorization.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { JwtConfigProvider } from '@/services/authorization/config/jwt/jwt-config.provider';
import { SafetyGateway } from './safety.gateway';

@Module({
  imports: [
    JwtModule.register({}),
    AuthorizationModule,
    LoggerModule,
  ],
  providers: [JwtConfigProvider, SafetyGateway],
  exports: [SafetyGateway],
})
export class SafetyModule {}
