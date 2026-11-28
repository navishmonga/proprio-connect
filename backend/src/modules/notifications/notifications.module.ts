import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Notification,
  NotificationSchema,
} from './schemas/notification.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Lease, LeaseSchema } from '../tenants/schemas/lease.schema.js';
import {
  RentSchedule,
  RentScheduleSchema,
} from '../payments/schemas/rent-schedule.schema.js';
import { NotificationsService } from './notifications.service.js';
import { NotificationsController } from './notifications.controller.js';
import { ScheduledTasksService } from './jobs/scheduled-tasks.service.js';
import { EmailModule } from '../email/email.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Notification.name, schema: NotificationSchema },
      { name: User.name, schema: UserSchema },
      { name: Lease.name, schema: LeaseSchema },
      { name: RentSchedule.name, schema: RentScheduleSchema },
    ]),
    EmailModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, ScheduledTasksService],
  exports: [NotificationsService, ScheduledTasksService],
})
export class NotificationsModule {}
