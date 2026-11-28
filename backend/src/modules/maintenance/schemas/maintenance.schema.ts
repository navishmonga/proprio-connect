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

@Schema({ _id: false })
export class InternalNote {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  authorId!: Types.ObjectId;

  @Prop({ required: true })
  authorName!: string;

  @Prop({ required: true })
  text!: string;

  @Prop({ default: Date.now })
  createdAt!: Date;
}

export const InternalNoteSchema = SchemaFactory.createForClass(InternalNote);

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
      ret.assignedManagerId = formatRef(ret.assignedManagerId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Maintenance {
  @Prop({ type: Types.ObjectId, ref: 'Organization', required: true })
  organizationId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Property', required: true })
  propertyId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Unit', default: null })
  unitId!: Types.ObjectId | null;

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
    default: MAINTENANCE_STATUS.OPEN,
  })
  status!: MaintenanceStatus;

  @Prop({ type: [String], default: [] })
  images!: string[];

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  assignedManagerId!: Types.ObjectId | null;

  @Prop({ type: [InternalNoteSchema], default: [] })
  internalNotes!: InternalNote[];

  @Prop({ type: Date, default: null })
  completedAt!: Date | null;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const MaintenanceSchema = SchemaFactory.createForClass(Maintenance);

MaintenanceSchema.index({ organizationId: 1 });
MaintenanceSchema.index({ propertyId: 1 });
MaintenanceSchema.index({ unitId: 1 });
MaintenanceSchema.index({ tenantId: 1 });
MaintenanceSchema.index({ assignedManagerId: 1 });
MaintenanceSchema.index({ status: 1 });
MaintenanceSchema.index({ priority: 1 });
