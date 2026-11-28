import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { USER_ROLES, type UserRole } from '../../../common/constants/index.js';

export type OrganizationDocument = HydratedDocument<Organization>;

@Schema({ _id: false })
export class OrganizationMember {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user!: Types.ObjectId;

  @Prop({
    required: true,
    enum: Object.values(USER_ROLES),
    default: USER_ROLES.TENANT,
  })
  role!: UserRole;

  @Prop({ default: Date.now })
  joinedAt!: Date;
}

export const OrganizationMemberSchema = SchemaFactory.createForClass(OrganizationMember);

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.ownerId = formatRef(ret.ownerId);
      if (Array.isArray(ret.members)) {
        ret.members = ret.members.map((m: any) => ({
          ...m,
          user: formatRef(m.user),
        }));
      }
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Organization {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug!: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  ownerId!: Types.ObjectId;

  @Prop({ type: [OrganizationMemberSchema], default: [] })
  members!: OrganizationMember[];

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);

// Indexes
OrganizationSchema.index({ ownerId: 1 });
OrganizationSchema.index({ 'members.user': 1 });
