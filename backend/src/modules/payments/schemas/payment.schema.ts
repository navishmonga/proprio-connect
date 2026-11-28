import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  type PaymentStatus,
  type PaymentMethod,
} from '../../../common/constants/index.js';
import { formatRef } from '../../../common/utils/schema.utils.js';

export type PaymentDocument = HydratedDocument<Payment>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.organizationId = formatRef(ret.organizationId);
      ret.rentScheduleId = formatRef(ret.rentScheduleId);
      ret.propertyId = formatRef(ret.propertyId);
      ret.unitId = formatRef(ret.unitId);
      ret.tenantId = formatRef(ret.tenantId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'Organization', required: true })
  organizationId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'RentSchedule', default: null })
  rentScheduleId!: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Unit', default: null })
  unitId!: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tenantId!: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  amount!: number;

  @Prop({ required: true, type: Date, default: Date.now })
  paidDate!: Date;

  @Prop({
    required: true,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.PAID,
  })
  status!: PaymentStatus;

  @Prop({
    required: true,
    enum: Object.values(PAYMENT_METHOD),
    default: PAYMENT_METHOD.STRIPE,
  })
  method!: PaymentMethod;

  @Prop({ type: String, default: null })
  transactionId!: string | null;

  @Prop({ type: String, default: null })
  stripeSessionId!: string | null;

  @Prop({ type: String, default: null })
  notes!: string | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

PaymentSchema.index({ organizationId: 1 });
PaymentSchema.index({ rentScheduleId: 1 });
PaymentSchema.index({ propertyId: 1 });
PaymentSchema.index({ tenantId: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ paidDate: 1 });
// SCHEMA-05 fix: sparse unique index on transactionId to prevent duplicate transactions
PaymentSchema.index({ transactionId: 1 }, { unique: true, sparse: true });
