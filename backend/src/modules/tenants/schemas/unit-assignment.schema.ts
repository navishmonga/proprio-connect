import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UnitAssignmentDocument = HydratedDocument<UnitAssignment>;

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.tenantId = formatRef(ret.tenantId);
      ret.unitId = formatRef(ret.unitId);
      ret.propertyId = formatRef(ret.propertyId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class UnitAssignment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tenantId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Unit', required: true })
  unitId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ required: true, default: Date.now })
  startDate!: Date;

  @Prop({ type: Date, default: null })
  endDate!: Date | null;

  @Prop({
    required: true,
    enum: ['active', 'moved', 'terminated'],
    default: 'active',
  })
  status!: 'active' | 'moved' | 'terminated';

  @Prop({ type: String, default: null })
  notes!: string | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const UnitAssignmentSchema = SchemaFactory.createForClass(UnitAssignment);

UnitAssignmentSchema.index({ tenantId: 1 });
UnitAssignmentSchema.index({ unitId: 1 });
UnitAssignmentSchema.index({ propertyId: 1 });
UnitAssignmentSchema.index({ status: 1 });
