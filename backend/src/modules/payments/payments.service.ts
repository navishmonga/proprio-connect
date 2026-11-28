import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema.js';
import {
  RentSchedule,
  RentScheduleDocument,
} from './schemas/rent-schedule.schema.js';
import { Lease, LeaseDocument } from '../tenants/schemas/lease.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { PropertiesService } from '../properties/properties.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { EmailService } from '../email/email.service.js';
import {
  NOTIFICATION_CHANNEL,
  NOTIFICATION_TYPE,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  RENT_SCHEDULE_STATUS,
  type PaymentMethod,
} from '../../common/constants/index.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';

import { RecordPaymentDto } from './dto/record-payment.dto.js';
export { RecordPaymentDto };

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    @InjectModel(RentSchedule.name)
    private readonly rentScheduleModel: Model<RentScheduleDocument>,
    @InjectModel(Lease.name)
    private readonly leaseModel: Model<LeaseDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly propertiesService: PropertiesService,
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('PaymentsService');
  }

  // RENT SCHEDULES
  async getRentSchedules(query: {
    organizationId?: string;
    tenantId?: string;
    propertyId?: string;
    status?: string;
  }) {
    const filter: Record<string, any> = {};
    if (query.organizationId) filter.organizationId = new Types.ObjectId(query.organizationId);
    if (query.tenantId) filter.tenantId = new Types.ObjectId(query.tenantId);
    if (query.propertyId) filter.propertyId = new Types.ObjectId(query.propertyId);
    if (query.status) filter.status = query.status;

    return this.rentScheduleModel
      .find(filter)
      .populate('tenantId', 'name email phone')
      .populate('propertyId', 'name address')
      .populate('unitId', 'unitNumber')
      .populate('leaseId', 'monthlyRent startDate endDate')
      .sort({ dueDate: -1 })
      .exec();
  }

  async getOutstandingBalance(tenantId?: string, organizationId?: string): Promise<{ totalOutstanding: number; count: number; items: RentSchedule[] }> {
    const filter: Record<string, any> = {
      status: { $in: [RENT_SCHEDULE_STATUS.PENDING, RENT_SCHEDULE_STATUS.OVERDUE] },
    };
    if (tenantId) filter.tenantId = new Types.ObjectId(tenantId);
    if (organizationId) filter.organizationId = new Types.ObjectId(organizationId);

    const items = await this.rentScheduleModel
      .find(filter)
      .populate('propertyId', 'name')
      .populate('unitId', 'unitNumber')
      .exec();

    const totalOutstanding = items.reduce((sum, item) => sum + (item.amount || 0), 0);
    return {
      totalOutstanding,
      count: items.length,
      items,
    };
  }

  // RECORD PAYMENT (MANUAL OR ADMIN)
  async recordPayment(dto: RecordPaymentDto): Promise<Payment> {
    // BUG-03 fix: prevent duplicate payments for the same rent schedule
    if (dto.rentScheduleId) {
      const existingSchedule = await this.rentScheduleModel.findById(dto.rentScheduleId);
      if (existingSchedule && existingSchedule.status === RENT_SCHEDULE_STATUS.PAID) {
        throw new BadRequestException(
          'This rent schedule has already been paid. Duplicate payment prevented.',
        );
      }
    }

    const payment = new this.paymentModel({
      organizationId: new Types.ObjectId(dto.organizationId),
      rentScheduleId: dto.rentScheduleId ? new Types.ObjectId(dto.rentScheduleId) : null,
      propertyId: new Types.ObjectId(dto.propertyId),
      unitId: dto.unitId ? new Types.ObjectId(dto.unitId) : null,
      tenantId: new Types.ObjectId(dto.tenantId),
      amount: dto.amount,
      paidDate: new Date(),
      status: PAYMENT_STATUS.PAID,
      method: dto.method || PAYMENT_METHOD.BANK_TRANSFER,
      transactionId: `TXN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      notes: dto.notes || 'Manually recorded payment',
    });

    const saved = await payment.save();

    // If tied to rent schedule, mark rent schedule as PAID
    if (dto.rentScheduleId) {
      await this.rentScheduleModel.findByIdAndUpdate(dto.rentScheduleId, {
        status: RENT_SCHEDULE_STATUS.PAID,
        paidAt: new Date(),
      });
    }

    await this.dispatchPaymentReceivedNotifications(saved);

    return saved;
  }

  // STRIPE TEST MODE / SIMULATION
  async createStripeCheckoutSession(rentScheduleId: string): Promise<{
    sessionId: string;
    url: string;
    amount: number;
    currency: string;
    mode: 'test_simulation';
  }> {
    const schedule = await this.rentScheduleModel
      .findById(rentScheduleId)
      .populate('propertyId', 'name')
      .populate('unitId', 'unitNumber')
      .exec();

    if (!schedule) {
      throw new NotFoundException('Rent schedule not found');
    }

    if (schedule.status === RENT_SCHEDULE_STATUS.PAID) {
      throw new BadRequestException('This rent invoice has already been paid');
    }

    const sessionId = `cs_test_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    return {
      sessionId,
      url: `/tenant/payments?session_id=${sessionId}&schedule_id=${rentScheduleId}&auto_complete=true`,
      amount: schedule.amount,
      currency: 'usd',
      mode: 'test_simulation',
    };
  }

  // PAYMENT WEBHOOK (REAL STRIPE OR TEST SIMULATION)
  async handlePaymentWebhook(body: {
    event: string;
    data: {
      sessionId: string;
      rentScheduleId: string;
      amount?: number;
      paymentIntentId?: string;
    };
  }): Promise<{ received: boolean; paymentId?: string }> {
    this.logger.log(`Received payment webhook event: ${body.event}`);

    if (body.event === 'checkout.session.completed' || body.event === 'payment_intent.succeeded') {
      const schedule = await this.rentScheduleModel.findById(body.data.rentScheduleId);
      if (!schedule) {
        throw new NotFoundException('Rent schedule not found for webhook');
      }

      if (schedule.status === RENT_SCHEDULE_STATUS.PAID) {
        return { received: true };
      }

      // Mark schedule paid
      schedule.status = RENT_SCHEDULE_STATUS.PAID;
      schedule.paidAt = new Date();
      await schedule.save();

      // Create Payment record
      const payment = new this.paymentModel({
        organizationId: schedule.organizationId,
        rentScheduleId: schedule._id,
        propertyId: schedule.propertyId,
        unitId: schedule.unitId,
        tenantId: schedule.tenantId,
        amount: body.data.amount || schedule.amount,
        paidDate: new Date(),
        status: PAYMENT_STATUS.PAID,
        method: PAYMENT_METHOD.STRIPE,
        transactionId: body.data.paymentIntentId || `pi_sim_${Date.now()}`,
        stripeSessionId: body.data.sessionId,
        notes: 'Paid via Stripe Test / Simulation',
      });

      const saved = await payment.save();
      await this.dispatchPaymentReceivedNotifications(saved);

      return { received: true, paymentId: saved.id };
    }

    if (body.event === 'payment_intent.payment_failed') {
      this.logger.warn(`Payment failed for rent schedule ${body.data?.rentScheduleId}`);
      return { received: true };
    }

    return { received: true };
  }


  async getPaymentHistory(query: {
    organizationId?: string;
    tenantId?: string;
    propertyId?: string;
    page?: number;
    limit?: number;
  }) {
    const filter: Record<string, any> = {};
    if (query.organizationId) filter.organizationId = new Types.ObjectId(query.organizationId);
    if (query.tenantId) filter.tenantId = new Types.ObjectId(query.tenantId);
    if (query.propertyId) filter.propertyId = new Types.ObjectId(query.propertyId);

    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.paymentModel
        .find(filter)
        .populate('tenantId', 'name email phone')
        .populate('propertyId', 'name address')
        .populate('unitId', 'unitNumber')
        .sort({ paidDate: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.paymentModel.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  private async dispatchPaymentReceivedNotifications(payment: PaymentDocument) {
    try {
      const [tenant, property] = await Promise.all([
        this.userModel.findById(payment.tenantId),
        this.propertiesService.findRawById(payment.propertyId),
      ]);

      const propName = property?.name || 'Property';

      // In-app notification
      await this.notificationsService.create({
        userId: String(payment.tenantId),
        organizationId: String(payment.organizationId),
        type: NOTIFICATION_TYPE.PAYMENT_RECEIVED,
        channel: NOTIFICATION_CHANNEL.IN_APP,
        title: 'Payment Received',
        message: `Your payment of $${payment.amount} for ${propName} has been processed successfully.`,
        metadata: { paymentId: String(payment._id), transactionId: payment.transactionId },
      });

      // Email notification
      if (tenant?.email) {
        await this.emailService.sendPaymentConfirmation(
          tenant.email,
          payment.amount,
          payment.paidDate,
          propName,
          payment.transactionId || 'N/A',
        );
      }
    } catch (err) {
      this.logger.error(`Error sending payment notifications: ${(err as Error).message}`);
    }
  }
}
