import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  type PaymentStatus,
  type PaymentMethod,
} from '../../../common/constants/index.js';

export type PaymentDocument = HydratedDocument<Payment>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.propertyId = ret.propertyId ? String(ret.propertyId) : null;
      ret.tenantId = ret.tenantId ? String(ret.tenantId) : null;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tenantId!: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  amount!: number;

  @Prop({ required: true, type: Date })
  dueDate!: Date;

  @Prop({ type: Date, default: null })
  paidDate!: Date | null;

  @Prop({
    required: true,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.PENDING,
  })
  status!: PaymentStatus;

  @Prop({
    enum: Object.values(PAYMENT_METHOD),
    default: null,
  })
  method!: PaymentMethod | null;

  @Prop({ type: String, default: null })
  transactionId!: string | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

// Indexes
PaymentSchema.index({ propertyId: 1 });
PaymentSchema.index({ tenantId: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ dueDate: 1 });
