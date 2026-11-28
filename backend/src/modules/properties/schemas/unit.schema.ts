import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { UNIT_STATUS, type UnitStatus } from '../../../common/constants/index.js';

export type UnitDocument = HydratedDocument<Unit>;

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.propertyId = formatRef(ret.propertyId);
      ret.buildingId = formatRef(ret.buildingId);
      ret.currentTenantId = formatRef(ret.currentTenantId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Unit {
  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Building', default: null })
  buildingId!: Types.ObjectId | null;

  @Prop({ required: true, trim: true })
  unitNumber!: string;

  @Prop({ type: Number, default: 1 })
  floor!: number;

  @Prop({ type: Number, default: 1, min: 0 })
  bedrooms!: number;

  @Prop({ type: Number, default: 1, min: 0 })
  bathrooms!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  squareFeet!: number;

  @Prop({ required: true, min: 0 })
  rentAmount!: number;

  @Prop({
    required: true,
    enum: Object.values(UNIT_STATUS),
    default: UNIT_STATUS.VACANT,
  })
  status!: UnitStatus;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  currentTenantId!: Types.ObjectId | null;

  @Prop({ type: String, default: null })
  description!: string | null;

  @Prop({ type: [String], default: [] })
  amenities!: string[];

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const UnitSchema = SchemaFactory.createForClass(Unit);

UnitSchema.index({ propertyId: 1 });
UnitSchema.index({ buildingId: 1 });
UnitSchema.index({ status: 1 });
UnitSchema.index({ currentTenantId: 1 });
UnitSchema.index({ propertyId: 1, unitNumber: 1 });
