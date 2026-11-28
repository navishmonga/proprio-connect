import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { configuration, validate } from './config/index.js';
import { DatabaseModule } from './database/index.js';
import { LoggerModule } from './shared/services/logger/logger.module.js';
import { RolesGuard } from './modules/auth/guards/roles.guard.js';

// Feature modules
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { OrganizationsModule } from './modules/organizations/organizations.module.js';
import { PropertiesModule } from './modules/properties/properties.module.js';
import { TenantsModule } from './modules/tenants/tenants.module.js';
import { MaintenanceModule } from './modules/maintenance/maintenance.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { UploadModule } from './modules/upload/upload.module.js';
import { EmailModule } from './modules/email/email.module.js';
import { HealthModule } from './modules/health/health.module.js';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate,
      envFilePath: ['.env', '.env.local'],
    }),

    // Background scheduled jobs
    ScheduleModule.forRoot(),

    // Rate limiting (generous for SPA navigation)
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('throttle.ttl') || 60000,
          limit: configService.get<number>('throttle.limit') || 1000,
        },
      ],
      inject: [ConfigService],
    }),

    // Database
    DatabaseModule,

    // Logger
    LoggerModule,

    // Core Feature modules
    AuthModule,
    UsersModule,
    OrganizationsModule,
    PropertiesModule,
    TenantsModule,
    MaintenanceModule,
    PaymentsModule,
    NotificationsModule,
    ReportsModule,
    UploadModule,
    EmailModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // AUTH-08 fix: register RolesGuard globally so @Roles() decorators take effect
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
