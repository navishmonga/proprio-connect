import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  RENT_SCHEDULE_STATUS,
  type RentScheduleStatus,
} from '../../../common/constants/index.js';

export type RentScheduleDocument = HydratedDocument<RentSchedule>;

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.organizationId = formatRef(ret.organizationId);
      ret.leaseId = formatRef(ret.leaseId);
      ret.tenantId = formatRef(ret.tenantId);
      ret.unitId = formatRef(ret.unitId);
      ret.propertyId = formatRef(ret.propertyId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class RentSchedule {
  @Prop({ type: Types.ObjectId, ref: 'Organization', required: true })
  organizationId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Lease', required: true })
  leaseId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tenantId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Unit', required: true })
  unitId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ required: true, type: Date })
  dueDate!: Date;

  @Prop({ required: true, min: 0 })
  amount!: number;

  @Prop({
    required: true,
    enum: Object.values(RENT_SCHEDULE_STATUS),
    default: RENT_SCHEDULE_STATUS.PENDING,
  })
  status!: RentScheduleStatus;

  @Prop({ type: String, required: true }) // e.g. "2026-09"
  period!: string;

  @Prop({ type: Date, default: null })
  paidAt!: Date | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const RentScheduleSchema = SchemaFactory.createForClass(RentSchedule);

RentScheduleSchema.index({ organizationId: 1 });
RentScheduleSchema.index({ leaseId: 1 });
RentScheduleSchema.index({ tenantId: 1 });
RentScheduleSchema.index({ dueDate: 1 });
RentScheduleSchema.index({ status: 1 });
RentScheduleSchema.index({ leaseId: 1, period: 1 }, { unique: true });
// SCHEMA-04 fix: compound indexes for dashboard and history query patterns
RentScheduleSchema.index({ organizationId: 1, status: 1 });
RentScheduleSchema.index({ tenantId: 1, status: 1 });
RentScheduleSchema.index({ propertyId: 1, status: 1 });

