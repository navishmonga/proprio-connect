import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Notification,
  NotificationDocument,
} from './schemas/notification.schema.js';
import { EmailService } from '../email/email.service.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import {
  NOTIFICATION_CHANNEL,
  NOTIFICATION_TYPE,
  type NotificationChannel,
  type NotificationType,
} from '../../common/constants/index.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';

export interface CreateNotificationDto {
  userId: string;
  organizationId?: string;
  type: NotificationType;
  channel?: NotificationChannel;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly emailService: EmailService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('NotificationsService');
  }

  async create(dto: CreateNotificationDto): Promise<Notification> {
    const channel = dto.channel || NOTIFICATION_CHANNEL.IN_APP;
    let deliveryStatus: 'pending' | 'sent' | 'failed' = 'sent';

    const user = await this.userModel.findById(dto.userId);

    // If channel is EMAIL or send email is desired
    if (channel === NOTIFICATION_CHANNEL.EMAIL && user?.email) {
      try {
        const sent = await this.emailService.sendEmail({
          to: user.email,
          subject: dto.title,
          text: dto.message,
          html: `<p>${dto.message}</p>`,
        });
        deliveryStatus = sent ? 'sent' : 'failed';
      } catch (err) {
        this.logger.error(`Failed to send email notification: ${(err as Error).message}`);
        deliveryStatus = 'failed';
      }
    }

    const notification = new this.notificationModel({
      userId: new Types.ObjectId(dto.userId),
      organizationId: dto.organizationId ? new Types.ObjectId(dto.organizationId) : null,
      type: dto.type,
      channel,
      title: dto.title,
      message: dto.message,
      read: false,
      deliveryStatus,
      retryCount: 0,
      metadata: dto.metadata || {},
    });

    return notification.save();
  }

  async findAllForUser(
    userId: string,
    page = 1,
    limit = 20,
  ): Promise<{ data: Notification[]; total: number; unreadCount: number }> {
    const userObjId = new Types.ObjectId(userId);
    const skip = (page - 1) * limit;

    const [data, total, unreadCount] = await Promise.all([
      this.notificationModel
        .find({ userId: userObjId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.notificationModel.countDocuments({ userId: userObjId }),
      this.notificationModel.countDocuments({ userId: userObjId, read: false }),
    ]);

    return { data, total, unreadCount };
  }

  async markAsRead(id: string, userId: string): Promise<Notification | null> {
    return this.notificationModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), userId: new Types.ObjectId(userId) },
        { read: true },
        { new: true },
      )
      .exec();
  }

  async markAllAsRead(userId: string): Promise<{ modifiedCount: number }> {
    const result = await this.notificationModel
      .updateMany(
        { userId: new Types.ObjectId(userId), read: false },
        { read: true },
      )
      .exec();
    return { modifiedCount: result.modifiedCount };
  }

  async retryFailedNotifications(): Promise<number> {
    const failedList = await this.notificationModel
      .find({
        channel: NOTIFICATION_CHANNEL.EMAIL,
        deliveryStatus: 'failed',
        retryCount: { $lt: 3 },
      })
      .populate('userId', 'email')
      .limit(50)
      .exec();

    let recovered = 0;
    const bulkOps: any[] = [];

    for (const notif of failedList) {
      const user = notif.userId as unknown as { email?: string };
      if (!user?.email) continue;

      let isSuccess = false;
      try {
        const sent = await this.emailService.sendEmail({
          to: user.email,
          subject: notif.title,
          text: notif.message,
        });

        if (sent) {
          isSuccess = true;
          recovered++;
        }
      } catch {
        isSuccess = false;
      }

      if (isSuccess) {
        bulkOps.push({
          updateOne: {
            filter: { _id: notif._id },
            update: { $set: { deliveryStatus: 'sent' } },
          },
        });
      } else {
        bulkOps.push({
          updateOne: {
            filter: { _id: notif._id },
            update: { $inc: { retryCount: 1 } },
          },
        });
      }
    }

    if (bulkOps.length > 0) {
      await this.notificationModel.bulkWrite(bulkOps);
    }

    if (failedList.length > 0) {
      this.logger.log(`Retry notifications: processed ${failedList.length}, recovered ${recovered}`);
    }
    return recovered;
  }
}
