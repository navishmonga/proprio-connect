import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { LEASE_STATUS, type LeaseStatus } from '../../../common/constants/index.js';

export type LeaseDocument = HydratedDocument<Lease>;

@Schema({ _id: false })
export class LeaseDocumentItem {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  url!: string;

  @Prop({ default: Date.now })
  uploadedAt!: Date;
}

export const LeaseDocumentItemSchema = SchemaFactory.createForClass(LeaseDocumentItem);

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.organizationId = formatRef(ret.organizationId);
      ret.propertyId = formatRef(ret.propertyId);
      ret.unitId = formatRef(ret.unitId);
      ret.tenantId = formatRef(ret.tenantId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Lease {
  @Prop({ type: Types.ObjectId, ref: 'Organization', required: true })
  organizationId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Unit', required: true })
  unitId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tenantId!: Types.ObjectId;

  @Prop({ required: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;

  @Prop({ required: true, min: 0 })
  monthlyRent!: number;

  @Prop({ required: true, min: 0, default: 0 })
  securityDeposit!: number;

  @Prop({
    required: true,
    enum: Object.values(LEASE_STATUS),
    default: LEASE_STATUS.ACTIVE,
  })
  status!: LeaseStatus;

  @Prop({ type: [LeaseDocumentItemSchema], default: [] })
  documents!: LeaseDocumentItem[];

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const LeaseSchema = SchemaFactory.createForClass(Lease);

LeaseSchema.index({ organizationId: 1 });
LeaseSchema.index({ propertyId: 1 });
LeaseSchema.index({ unitId: 1 });
LeaseSchema.index({ tenantId: 1 });
LeaseSchema.index({ status: 1 });
LeaseSchema.index({ endDate: 1 });
