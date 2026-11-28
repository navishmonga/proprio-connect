import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Unit, UnitSchema } from '../properties/schemas/unit.schema.js';
import {
  UnitAssignment,
  UnitAssignmentSchema,
} from './schemas/unit-assignment.schema.js';
import { Lease, LeaseSchema } from './schemas/lease.schema.js';
import { TenantsService } from './tenants.service.js';
import { TenantsController } from './tenants.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Unit.name, schema: UnitSchema },
      { name: UnitAssignment.name, schema: UnitAssignmentSchema },
      { name: Lease.name, schema: LeaseSchema },
    ]),
  ],
  controllers: [TenantsController],
  providers: [TenantsService],
  exports: [TenantsService],
})
export class TenantsModule {}
