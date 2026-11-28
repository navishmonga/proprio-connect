import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BuildingDocument = HydratedDocument<Building>;

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.propertyId = formatRef(ret.propertyId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Building {
  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ type: String, default: null, trim: true })
  description!: string | null;

  @Prop({ type: Number, default: 1, min: 1 })
  totalFloors!: number;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const BuildingSchema = SchemaFactory.createForClass(Building);

BuildingSchema.index({ propertyId: 1 });
