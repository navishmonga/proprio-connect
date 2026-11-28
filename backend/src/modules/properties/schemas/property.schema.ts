import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  PROPERTY_STATUS,
  PROPERTY_TYPES,
  type PropertyStatus,
  type PropertyType,
} from '../../../common/constants/index.js';

export type PropertyDocument = HydratedDocument<Property>;

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.organizationId = formatRef(ret.organizationId);
      ret.ownerId = formatRef(ret.ownerId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Property {
  @Prop({ type: Types.ObjectId, ref: 'Organization', required: true })
  organizationId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  ownerId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true })
  address!: string;

  @Prop({ required: true, trim: true })
  city!: string;

  @Prop({ required: true, trim: true })
  state!: string;

  @Prop({ required: true, trim: true })
  zipCode!: string;

  @Prop({
    required: true,
    enum: Object.values(PROPERTY_TYPES),
    default: PROPERTY_TYPES.APARTMENT,
  })
  type!: PropertyType;

  @Prop({
    required: true,
    enum: Object.values(PROPERTY_STATUS),
    default: PROPERTY_STATUS.ACTIVE,
  })
  status!: PropertyStatus;

  @Prop({ type: [String], default: [] })
  images!: string[];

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

export const PropertySchema = SchemaFactory.createForClass(Property);

// Indexes
PropertySchema.index({ organizationId: 1 });
PropertySchema.index({ ownerId: 1 });
PropertySchema.index({ status: 1 });
PropertySchema.index({ city: 1, state: 1 });
