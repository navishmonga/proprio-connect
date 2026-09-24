import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  MAINTENANCE_STATUS,
  MAINTENANCE_PRIORITY,
  MAINTENANCE_CATEGORY,
  type MaintenanceStatus,
  type MaintenancePriority,
  type MaintenanceCategory,
} from '../../../common/constants/index.js';

export type MaintenanceDocument = HydratedDocument<Maintenance>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.propertyId = ret.propertyId ? String(ret.propertyId) : null;
      ret.tenantId = ret.tenantId ? String(ret.tenantId) : null;
      ret.assignedTo = ret.assignedTo ? String(ret.assignedTo) : null;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Maintenance {
  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tenantId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, trim: true })
  description!: string;

  @Prop({
    required: true,
    enum: Object.values(MAINTENANCE_CATEGORY),
    default: MAINTENANCE_CATEGORY.OTHER,
  })
  category!: MaintenanceCategory;

  @Prop({
    required: true,
    enum: Object.values(MAINTENANCE_PRIORITY),
    default: MAINTENANCE_PRIORITY.MEDIUM,
  })
  priority!: MaintenancePriority;

  @Prop({
    required: true,
    enum: Object.values(MAINTENANCE_STATUS),
    default: MAINTENANCE_STATUS.SUBMITTED,
  })
  status!: MaintenanceStatus;

  @Prop({ type: [String], default: [] })
  images!: string[];

  @Prop({ type: Date, default: null })
  scheduledDate!: Date | null;

  @Prop({ type: Date, default: null })
  completedDate!: Date | null;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  assignedTo!: Types.ObjectId | null;

  @Prop({ type: String, default: null })
  notes!: string | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const MaintenanceSchema = SchemaFactory.createForClass(Maintenance);

// Indexes
MaintenanceSchema.index({ propertyId: 1 });
MaintenanceSchema.index({ tenantId: 1 });
MaintenanceSchema.index({ status: 1 });
MaintenanceSchema.index({ priority: 1 });
