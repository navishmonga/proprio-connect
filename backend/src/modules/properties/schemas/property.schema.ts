import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  PROPERTY_STATUS,
  PROPERTY_TYPES,
  type PropertyStatus,
  type PropertyType,
} from '../../../common/constants/index.js';

export type PropertyDocument = HydratedDocument<Property>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.landlordId = ret.landlordId ? String(ret.landlordId) : null;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Property {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  landlordId!: Types.ObjectId;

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

  @Prop({ required: true, min: 0 })
  bedrooms!: number;

  @Prop({ required: true, min: 0 })
  bathrooms!: number;

  @Prop({ min: 0, default: 0 })
  squareFeet!: number;

  @Prop({ required: true, min: 0 })
  rent!: number;

  @Prop({
    required: true,
    enum: Object.values(PROPERTY_STATUS),
    default: PROPERTY_STATUS.AVAILABLE,
  })
  status!: PropertyStatus;

  @Prop({ type: [String], default: [] })
  images!: string[];

  @Prop({ type: String, default: null })
  description!: string | null;

  @Prop({ type: [String], default: [] })
  amenities!: string[];

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  tenantId!: Types.ObjectId | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const PropertySchema = SchemaFactory.createForClass(Property);

// Indexes
PropertySchema.index({ landlordId: 1 });
PropertySchema.index({ tenantId: 1 });
PropertySchema.index({ status: 1 });
PropertySchema.index({ city: 1, state: 1 });
