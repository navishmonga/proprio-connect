import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Property, PropertySchema } from '../properties/schemas/property.schema.js';
import { Unit, UnitSchema } from '../properties/schemas/unit.schema.js';
import { Lease, LeaseSchema } from '../tenants/schemas/lease.schema.js';
import {
  RentSchedule,
  RentScheduleSchema,
} from '../payments/schemas/rent-schedule.schema.js';
import { Payment, PaymentSchema } from '../payments/schemas/payment.schema.js';
import {
  Maintenance,
  MaintenanceSchema,
} from '../maintenance/schemas/maintenance.schema.js';
import { ReportsService } from './reports.service.js';
import { ReportsController } from './reports.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: Unit.name, schema: UnitSchema },
      { name: Lease.name, schema: LeaseSchema },
      { name: RentSchedule.name, schema: RentScheduleSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: Maintenance.name, schema: MaintenanceSchema },
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
