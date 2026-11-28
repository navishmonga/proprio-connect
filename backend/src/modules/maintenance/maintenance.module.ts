import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Maintenance,
  MaintenanceSchema,
} from './schemas/maintenance.schema.js';
import { Property, PropertySchema } from '../properties/schemas/property.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { UnitAssignment, UnitAssignmentSchema } from '../tenants/schemas/unit-assignment.schema.js';
import { MaintenanceService } from './maintenance.service.js';
import { MaintenanceController } from './maintenance.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { EmailModule } from '../email/email.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Maintenance.name, schema: MaintenanceSchema },
      { name: Property.name, schema: PropertySchema },
      { name: User.name, schema: UserSchema },
      { name: UnitAssignment.name, schema: UnitAssignmentSchema },
    ]),
    NotificationsModule,
    EmailModule,
  ],

  controllers: [MaintenanceController],
  providers: [MaintenanceService],
  exports: [MaintenanceService],
})
export class MaintenanceModule {}
