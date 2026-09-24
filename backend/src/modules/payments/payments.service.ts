import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { PropertiesService } from '../properties/properties.service.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';
import { USER_ROLES, PAYMENT_STATUS } from '../../common/constants/index.js';

type PaymentFilter = {
  propertyId?: Types.ObjectId | { $in: Types.ObjectId[] };
  tenantId?: Types.ObjectId;
};

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private readonly propertiesService: PropertiesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('PaymentsService');
  }

  async create(
    createPaymentDto: CreatePaymentDto,
    user: AuthenticatedUser,
  ): Promise<PaymentDocument> {
    if (user.role !== USER_ROLES.LANDLORD) {
      throw new ForbiddenException('Only landlords can create payment records');
    }

    // Verify landlord owns this property and get tenant
    const property = await this.propertiesService.findById(
      createPaymentDto.propertyId,
      user,
    );

    if (!property.tenantId) {
      throw new ForbiddenException('Property does not have an assigned tenant');
    }

    const payment = new this.paymentModel({
      ...createPaymentDto,
      propertyId: new Types.ObjectId(createPaymentDto.propertyId),
      tenantId: property.tenantId,
      dueDate: new Date(createPaymentDto.dueDate),
      status: PAYMENT_STATUS.PENDING,
    });

    const savedPayment = await payment.save();
    this.logger.log(`Payment created: ${savedPayment.id} by ${user.email}`);
    return savedPayment;
  }

  async findAll(
    user: AuthenticatedUser,
    propertyId?: string,
    tenantId?: string,
  ): Promise<PaymentDocument[]> {
    const filter: PaymentFilter = {};

    if (propertyId) {
      filter.propertyId = new Types.ObjectId(propertyId);
    }

    if (tenantId) {
      filter.tenantId = new Types.ObjectId(tenantId);
    }

    if (user.role === USER_ROLES.LANDLORD) {
      // Get all properties owned by landlord
      const properties = await this.propertiesService.findByLandlordId(user.id);
      const propertyIds = properties.map((p) => new Types.ObjectId(p.id));

      if (propertyId) {
        if (!propertyIds.some((id) => id.toString() === propertyId)) {
          throw new ForbiddenException('You do not have access to this property');
        }
      } else {
        filter.propertyId = { $in: propertyIds };
      }
    } else {
      // Tenant sees only their payments
      filter.tenantId = new Types.ObjectId(user.id);
    }

    return this.paymentModel.find(filter).sort({ dueDate: -1 }).exec();
  }

  async findById(id: string, user: AuthenticatedUser): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findById(id).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    await this.checkAccess(payment, user);
    return payment;
  }

  async update(
    id: string,
    updatePaymentDto: UpdatePaymentDto,
    user: AuthenticatedUser,
  ): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findById(id).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    await this.checkAccess(payment, user);

    const updateData: Record<string, unknown> = { ...updatePaymentDto };

    if (updatePaymentDto.paidDate) {
      updateData.paidDate = new Date(updatePaymentDto.paidDate);
    }

    const updatedPayment = await this.paymentModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedPayment) {
      throw new NotFoundException('Payment not found');
    }

    this.logger.log(`Payment updated: ${id} by ${user.email}`);
    return updatedPayment;
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    if (user.role !== USER_ROLES.LANDLORD) {
      throw new ForbiddenException('Only landlords can delete payments');
    }

    const payment = await this.paymentModel.findById(id).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    await this.checkAccess(payment, user);

    await this.paymentModel.findByIdAndDelete(id).exec();
    this.logger.log(`Payment deleted: ${id} by ${user.email}`);
  }

  private async checkAccess(
    payment: PaymentDocument,
    user: AuthenticatedUser,
  ): Promise<void> {
    if (user.role === USER_ROLES.TENANT) {
      if (payment.tenantId.toString() !== user.id) {
        throw new ForbiddenException('You do not have access to this payment');
      }
    } else if (user.role === USER_ROLES.LANDLORD) {
      const properties = await this.propertiesService.findByLandlordId(user.id);
      const propertyIds = properties.map((p) => p.id);
      if (!propertyIds.includes(payment.propertyId.toString())) {
        throw new ForbiddenException('You do not have access to this payment');
      }
    }
  }
}
