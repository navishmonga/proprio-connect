import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Lease, LeaseDocument } from '../../tenants/schemas/lease.schema.js';
import { RentSchedule, RentScheduleDocument } from '../../payments/schemas/rent-schedule.schema.js';
import { NotificationsService } from '../notifications.service.js';
import { EmailService } from '../../email/email.service.js';
import {
  LEASE_STATUS,
  NOTIFICATION_CHANNEL,
  NOTIFICATION_TYPE,
  RENT_SCHEDULE_STATUS,
} from '../../../common/constants/index.js';
import { LoggerService } from '../../../shared/services/logger/logger.service.js';

@Injectable()
export class ScheduledTasksService {
  constructor(
    @InjectModel(Lease.name)
    private readonly leaseModel: Model<LeaseDocument>,
    @InjectModel(RentSchedule.name)
    private readonly rentScheduleModel: Model<RentScheduleDocument>,
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('ScheduledTasksService');
  }

  // Run every hour or daily at midnight
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailyTasks() {
    this.logger.log('Starting daily scheduled maintenance tasks...');
    await this.generateMonthlyRent();
    await this.markOverdueRentSchedules();
    await this.checkRentDueReminders();
    await this.checkLeaseExpirations();
    await this.retryFailedNotifications();
    this.logger.log('Daily scheduled tasks completed.');
  }

  // MISS-01 fix: automatically mark pending rent schedules past their due date as OVERDUE
  async markOverdueRentSchedules(): Promise<number> {
    const now = new Date();
    const result = await this.rentScheduleModel.updateMany(
      {
        status: RENT_SCHEDULE_STATUS.PENDING,
        dueDate: { $lt: now },
      },
      {
        $set: { status: RENT_SCHEDULE_STATUS.OVERDUE },
      },
    );

    if (result.modifiedCount > 0) {
      this.logger.log(`Marked ${result.modifiedCount} overdue rent schedules`);
    }
    return result.modifiedCount;
  }

  // Generate monthly rent schedules for active leases
  async generateMonthlyRent(): Promise<number> {
    const now = new Date();
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const dueDate = new Date(now.getFullYear(), now.getMonth(), 1); // 1st of month

    const activeLeases = await this.leaseModel.find({
      status: LEASE_STATUS.ACTIVE,
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    let createdCount = 0;
    for (const lease of activeLeases) {
      const existing = await this.rentScheduleModel.findOne({
        leaseId: lease._id,
        period,
      });

      if (!existing) {
        await this.rentScheduleModel.create({
          organizationId: lease.organizationId,
          leaseId: lease._id,
          tenantId: lease.tenantId,
          unitId: lease.unitId,
          propertyId: lease.propertyId,
          dueDate,
          amount: lease.monthlyRent,
          status: RENT_SCHEDULE_STATUS.PENDING,
          period,
        });

        // Send in-app notification
        await this.notificationsService.create({
          userId: String(lease.tenantId),
          organizationId: String(lease.organizationId),
          type: NOTIFICATION_TYPE.RENT_DUE,
          channel: NOTIFICATION_CHANNEL.IN_APP,
          title: `Rent Due for ${period}`,
          message: `Your rent of $${lease.monthlyRent} for ${period} is due on ${dueDate.toLocaleDateString()}.`,
          metadata: { leaseId: String(lease._id), period },
        });

        createdCount++;
      }
    }

    if (createdCount > 0) {
      this.logger.log(`Generated ${createdCount} new rent schedules for period ${period}`);
    }
    return createdCount;
  }

  // Remind tenants of upcoming due rent
  async checkRentDueReminders(): Promise<void> {
    const now = new Date();
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const dueSoon = await this.rentScheduleModel
      .find({
        status: RENT_SCHEDULE_STATUS.PENDING,
        dueDate: { $gte: now, $lte: threeDaysLater },
      })
      .populate('tenantId', 'email name')
      .populate('propertyId', 'name')
      .exec();

    for (const item of dueSoon) {
      const tenant = item.tenantId as any;
      const prop = item.propertyId as any;

      if (tenant?.email) {
        await this.emailService.sendPaymentReminder(
          tenant.email,
          item.amount,
          item.dueDate,
          prop?.name || 'Your Property',
        );
      }
    }
  }

  // Check for leases expiring in next 30 days
  async checkLeaseExpirations(): Promise<void> {
    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const expiringLeases = await this.leaseModel
      .find({
        status: LEASE_STATUS.ACTIVE,
        endDate: { $gte: now, $lte: thirtyDaysLater },
      })
      .populate('tenantId', 'email name')
      .populate('propertyId', 'name')
      .exec();

    for (const lease of expiringLeases) {
      const tenant = lease.tenantId as any;
      const prop = lease.propertyId as any;

      // In-app alert
      await this.notificationsService.create({
        userId: String(lease.tenantId?._id || lease.tenantId),
        organizationId: String(lease.organizationId),
        type: NOTIFICATION_TYPE.LEASE_EXPIRY,
        channel: NOTIFICATION_CHANNEL.IN_APP,
        title: 'Lease Expiring Soon',
        message: `Your lease for ${prop?.name || 'unit'} is ending on ${new Date(lease.endDate).toLocaleDateString()}.`,
      });

      // Email alert
      if (tenant?.email) {
        await this.emailService.sendLeaseExpiryNotification(
          tenant.email,
          prop?.name || 'Your Unit',
          lease.endDate,
        );
      }
    }
  }

  // Retry failed notifications
  @Cron(CronExpression.EVERY_30_MINUTES)
  async retryFailedNotifications(): Promise<void> {
    await this.notificationsService.retryFailedNotifications();
  }
}
