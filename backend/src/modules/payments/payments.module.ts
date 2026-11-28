import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Payment, PaymentSchema } from './schemas/payment.schema.js';
import {
  RentSchedule,
  RentScheduleSchema,
} from './schemas/rent-schedule.schema.js';
import { Lease, LeaseSchema } from '../tenants/schemas/lease.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { PropertiesModule } from '../properties/properties.module.js';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { EmailModule } from '../email/email.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Payment.name, schema: PaymentSchema },
      { name: RentSchedule.name, schema: RentScheduleSchema },
      { name: Lease.name, schema: LeaseSchema },
      { name: User.name, schema: UserSchema },
    ]),
    PropertiesModule,
    NotificationsModule,
    EmailModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
