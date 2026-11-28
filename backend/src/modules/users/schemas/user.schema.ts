import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { USER_ROLES, type UserRole } from '../../../common/constants/index.js';

export type UserDocument = HydratedDocument<User>;

@Schema({ _id: false })
export class EmergencyContact {
  @Prop({ default: '' })
  name!: string;

  @Prop({ default: '' })
  phone!: string;

  @Prop({ default: '' })
  relationship!: string;
}

export const EmergencyContactSchema = SchemaFactory.createForClass(EmergencyContact);

import { formatRef } from '../../../common/utils/schema.utils.js';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.currentOrganizationId = formatRef(ret.currentOrganizationId);
      delete ret._id;
      delete ret.__v;
      delete ret.password;
      delete ret.refreshToken;
      return ret;
    },
  },
})
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: false, default: null })
  password!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({
    required: true,
    enum: Object.values(USER_ROLES),
    default: USER_ROLES.TENANT,
  })
  role!: UserRole;

  @Prop({ type: String, default: null })
  avatar!: string | null;

  @Prop({ type: String, default: null })
  phone!: string | null;

  @Prop({ type: String, default: null })
  bio!: string | null;

  @Prop({ type: String, default: null })
  googleId!: string | null;

  @Prop({ type: Types.ObjectId, ref: 'Organization', default: null })
  currentOrganizationId!: Types.ObjectId | null;

  @Prop({ type: EmergencyContactSchema, default: () => ({}) })
  emergencyContact!: EmergencyContact;

  @Prop({ type: String, default: null })
  refreshToken!: string | null;

  @Prop({ default: true })
  isActive!: boolean;

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// SCHEMA-03 fix: declare explicit unique index so it is present even when autoIndex is disabled
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ googleId: 1 });
UserSchema.index({ currentOrganizationId: 1 });
