import 'dotenv/config';

import { ConsoleLogger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { join } from 'path';
import { mkdirSync } from 'fs';

import { AppModule } from '@/app.module';
import { GlobalConfigOptions } from '@/config/global.config';
import helmet from 'helmet';
import { Environment } from './config/enums/environment.enum';
import { ApiExceptionFilter } from './filters/api-exception/api-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    logger: new ConsoleLogger({
      prefix: process.env.APP_NAME ?? 'Nest',
    }),
  });

  mkdirSync(join(process.cwd(), 'uploads'), { recursive: true });

  app.useWebSocketAdapter(new IoAdapter(app));

  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads',
  });

  app.use(helmet.xContentTypeOptions());
  app.use(helmet.frameguard({ action: 'deny' }));
  app.use(helmet.referrerPolicy({ policy: 'no-referrer' }));

  const globalConfig = app.get(GlobalConfigOptions);
  if (globalConfig.NODE_ENV === Environment.Production) {
    app.use(
      helmet.hsts({
        maxAge: 31536000,
        includeSubDomains: true,
        preload: false,
      }),
    );
  }

  const exceptionFilter = await app.resolve(ApiExceptionFilter);

  app.useGlobalFilters(exceptionFilter);
  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );

  app.use(cookieParser());

  if (globalConfig.CORS.ENABLED) {
    const allowedOrigins = globalConfig.CORS.ALLOWED_ORIGINS;

    app.enableCors({
      origin: allowedOrigins,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
      credentials: true,
    });
  }

  const config = new DocumentBuilder()
    .setTitle('Women Safety Alert System')
    .setDescription(
      'Backend API for the Women Safety Alert System — SOS alerts, danger zones, trusted contacts, and more.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document);

  const port = globalConfig.PORT;
  await app.listen(port);
}
bootstrap();
