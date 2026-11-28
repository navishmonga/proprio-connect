import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { LoggerService } from './shared/services/logger/logger.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const loggerService = app.get(LoggerService);

  // Use custom logger
  app.useLogger(loggerService);

  // Global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter(loggerService));

  // Global logging interceptor
  app.useGlobalInterceptors(new LoggingInterceptor(loggerService));

  // Security
  app.use(helmet());

  // CORS
  const allowedOrigin = configService.get<string>('cors.origin');
  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      // Allow requests with no origin (mobile apps, curl, Swagger UI, etc.)
      if (!origin) {
        return callback(null, true);
      }
      // Always allow localhost in any environment for local development
      if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true);
      }
      // In production, only allow the explicitly configured origin
      if (allowedOrigin && origin === allowedOrigin) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: origin '${origin}' is not allowed`), false);
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-organization-id', 'Accept', 'Origin'],
    credentials: true,
  });

  // Global prefix
  const apiPrefix = configService.get<string>('apiPrefix') || 'api';
  app.setGlobalPrefix(apiPrefix);

  // Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Graceful shutdown hooks
  app.enableShutdownHooks();

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = configService.get<number>('port') || 3000;

  // Swagger documentation — only in non-production environments
  if (configService.get<string>('nodeEnv') !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('PropiO Connect API')
      .setDescription('Property Management System API Documentation')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'Authorization',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management endpoints')
      .addTag('organizations', 'Multi-tenant organization endpoints')
      .addTag('properties', 'Property, Building, and Unit management endpoints')
      .addTag('tenants', 'Tenant profiles, unit assignments, and leases endpoints')
      .addTag('payments', 'Rent schedules and payment management endpoints')
      .addTag('maintenance', 'Maintenance request workflow endpoints')
      .addTag('notifications', 'In-app and email notifications endpoints')
      .addTag('reports', 'Owner & Manager dashboards and analytics reports')
      .addTag('upload', 'File upload endpoints')
      .addTag('health', 'Health check endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });

    loggerService.log(`📚 Swagger documentation: http://localhost:${port}/docs`);
  }

  await app.listen(port);

  loggerService.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);

}

bootstrap();
