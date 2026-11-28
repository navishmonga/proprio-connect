import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import {
  NOTIFICATION_CHANNEL,
  NOTIFICATION_TYPE,
  type NotificationChannel,
  type NotificationType,
} from '../../../common/constants/index.js';

export type NotificationDocument = HydratedDocument<Notification>;

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.userId = formatRef(ret.userId);
      ret.organizationId = formatRef(ret.organizationId);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Notification {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Organization', default: null })
  organizationId!: Types.ObjectId | null;

  @Prop({
    required: true,
    enum: Object.values(NOTIFICATION_TYPE),
  })
  type!: NotificationType;

  @Prop({
    required: true,
    enum: Object.values(NOTIFICATION_CHANNEL),
    default: NOTIFICATION_CHANNEL.IN_APP,
  })
  channel!: NotificationChannel;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, trim: true })
  message!: string;

  @Prop({ default: false })
  read!: boolean;

  @Prop({
    required: true,
    enum: ['pending', 'sent', 'failed'],
    default: 'sent',
  })
  deliveryStatus!: 'pending' | 'sent' | 'failed';

  @Prop({ default: 0 })
  retryCount!: number;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  metadata!: Record<string, any>;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

NotificationSchema.index({ userId: 1, read: 1 });
NotificationSchema.index({ organizationId: 1 });
NotificationSchema.index({ deliveryStatus: 1, retryCount: 1 });
NotificationSchema.index({ createdAt: -1 });
