import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MessageDocument = HydratedDocument<Message>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.senderId = ret.senderId ? String(ret.senderId) : null;
      ret.receiverId = ret.receiverId ? String(ret.receiverId) : null;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Message {
  @Prop({ required: true, index: true })
  conversationId!: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  senderId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  receiverId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  content!: string;

  @Prop({ default: false })
  read!: boolean;

  @Prop({ type: [String], default: [] })
  attachments!: string[];

  // Virtual for id
  id!: string;

  // Timestamps
  createdAt!: Date;
  updatedAt!: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

// Indexes
MessageSchema.index({ conversationId: 1 });
MessageSchema.index({ senderId: 1 });
MessageSchema.index({ receiverId: 1 });
MessageSchema.index({ createdAt: -1 });

// Generate conversation ID from sender and receiver (sorted for consistency)
// Using validate instead of pre-save for Mongoose 9 compatibility
MessageSchema.pre('validate', function () {
  if (!this.conversationId && this.senderId && this.receiverId) {
    const ids = [this.senderId.toString(), this.receiverId.toString()].sort();
    this.conversationId = `conv-${ids[0]}-${ids[1]}`;
  }
});
