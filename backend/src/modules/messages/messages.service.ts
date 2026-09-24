import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('MessagesService');
  }

  async create(
    createMessageDto: CreateMessageDto,
    user: AuthenticatedUser,
  ): Promise<MessageDocument> {
    const message = new this.messageModel({
      ...createMessageDto,
      senderId: new Types.ObjectId(user.id),
      receiverId: new Types.ObjectId(createMessageDto.receiverId),
    });

    const savedMessage = await message.save();
    this.logger.log(
      `Message sent from ${user.email} to ${createMessageDto.receiverId}`,
    );
    return savedMessage;
  }

  async findAll(
    user: AuthenticatedUser,
    conversationId?: string,
  ): Promise<MessageDocument[]> {
    const userId = new Types.ObjectId(user.id);

    const filter = conversationId
      ? { conversationId }
      : {
          $or: [{ senderId: userId }, { receiverId: userId }],
        };

    return this.messageModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async getConversations(user: AuthenticatedUser): Promise<MessageDocument[]> {
    const userId = new Types.ObjectId(user.id);

    // Get the latest message from each conversation
    const conversations = await this.messageModel.aggregate([
      {
        $match: {
          $or: [{ senderId: userId }, { receiverId: userId }],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$conversationId',
          latestMessage: { $first: '$$ROOT' },
        },
      },
      {
        $replaceRoot: { newRoot: '$latestMessage' },
      },
      {
        $sort: { createdAt: -1 },
      },
    ]);

    return conversations;
  }

  async markAsRead(
    id: string,
    user: AuthenticatedUser,
  ): Promise<{ message: string }> {
    const message = await this.messageModel.findById(id).exec();
    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Only the receiver can mark a message as read
    if (message.receiverId.toString() !== user.id) {
      throw new NotFoundException('Message not found');
    }

    await this.messageModel.findByIdAndUpdate(id, { read: true }).exec();
    this.logger.log(`Message ${id} marked as read by ${user.email}`);

    return { message: 'Message marked as read' };
  }

  async markConversationAsRead(
    conversationId: string,
    user: AuthenticatedUser,
  ): Promise<void> {
    await this.messageModel.updateMany(
      {
        conversationId,
        receiverId: new Types.ObjectId(user.id),
        read: false,
      },
      { read: true },
    );

    this.logger.log(
      `Conversation ${conversationId} marked as read by ${user.email}`,
    );
  }

  async getUnreadCount(user: AuthenticatedUser): Promise<number> {
    return this.messageModel.countDocuments({
      receiverId: new Types.ObjectId(user.id),
      read: false,
    });
  }
}
