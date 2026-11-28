import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Maintenance,
  MaintenanceDocument,
} from './schemas/maintenance.schema.js';
import {
  AddInternalNoteDto,
  AssignManagerDto,
  CreateMaintenanceDto,
} from './dto/create-maintenance.dto.js';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto.js';
import { Property, PropertyDocument } from '../properties/schemas/property.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { UnitAssignment, UnitAssignmentDocument } from '../tenants/schemas/unit-assignment.schema.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { EmailService } from '../email/email.service.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';
import {
  MAINTENANCE_STATUS,
  MAINTENANCE_PRIORITY,
  NOTIFICATION_CHANNEL,
  NOTIFICATION_TYPE,
  type MaintenanceStatus,
} from '../../common/constants/index.js';

@Injectable()
export class MaintenanceService {
  constructor(
    @InjectModel(Maintenance.name)
    private readonly maintenanceModel: Model<MaintenanceDocument>,
    @InjectModel(Property.name)
    private readonly propertyModel: Model<PropertyDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(UnitAssignment.name)
    private readonly assignmentModel: Model<UnitAssignmentDocument>,
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('MaintenanceService');
  }

  async create(
    dto: CreateMaintenanceDto,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    let propertyId = dto.propertyId;
    let unitId = dto.unitId;

    if (!propertyId) {
      const assignment = await this.assignmentModel.findOne({
        tenantId: new Types.ObjectId(user.id),
        status: 'active',
      });
      if (assignment) {
        propertyId = assignment.propertyId ? String(assignment.propertyId) : undefined;
        unitId = unitId || (assignment.unitId ? String(assignment.unitId) : undefined);
      }
    }

    if (!propertyId) {
      // BUG-04 fix: do NOT fallback to a random property — require explicit property
      throw new BadRequestException(
        'No active unit assignment found. Please provide a property ID to submit a maintenance request.',
      );
    }

    const property = await this.propertyModel.findById(propertyId);
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const orgId = dto.organizationId || property.organizationId || user.currentOrganizationId;

    const maintenance = new this.maintenanceModel({
      organizationId: new Types.ObjectId(orgId),
      propertyId: new Types.ObjectId(propertyId),
      unitId: unitId ? new Types.ObjectId(unitId) : null,

      tenantId: new Types.ObjectId(user.id),
      title: dto.title,
      description: dto.description,
      category: dto.category,
      priority: dto.priority || MAINTENANCE_PRIORITY.MEDIUM,
      status: MAINTENANCE_STATUS.OPEN,
      images: dto.images || [],
      internalNotes: [],
      completedAt: null,
    });

    const saved = await maintenance.save();
    this.logger.log(`Maintenance request created: ${saved.id} by ${user.email}`);

    // In-app notification for tenant confirming submission
    await this.notificationsService.create({
      userId: user.id,
      organizationId: String(orgId),
      type: NOTIFICATION_TYPE.MAINTENANCE_UPDATE,
      channel: NOTIFICATION_CHANNEL.IN_APP,
      title: 'Maintenance Request Submitted',
      message: `Your request "${dto.title}" has been received and is currently Open.`,
      metadata: { maintenanceId: saved.id },
    });

    return saved;
  }

  async findAll(query: {
    organizationId?: string;
    propertyId?: string;
    tenantId?: string;
    assignedManagerId?: string;
    status?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }): Promise<MaintenanceDocument[]> {
    const filter: Record<string, any> = {};

    if (query.organizationId) filter.organizationId = new Types.ObjectId(query.organizationId);
    if (query.propertyId) filter.propertyId = new Types.ObjectId(query.propertyId);
    if (query.tenantId) filter.tenantId = new Types.ObjectId(query.tenantId);
    if (query.assignedManagerId) filter.assignedManagerId = new Types.ObjectId(query.assignedManagerId);
    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;

    let mongoQuery = this.maintenanceModel
      .find(filter)
      .populate('tenantId', 'name email phone avatar')
      .populate('propertyId', 'name address')
      .populate('unitId', 'unitNumber')
      .populate('assignedManagerId', 'name email')
      .sort({ createdAt: -1 });

    if (query.page && query.limit) {
      const page = Math.max(1, Number(query.page));
      const limit = Math.max(1, Number(query.limit));
      mongoQuery = mongoQuery.skip((page - 1) * limit).limit(limit);
    } else if (query.limit) {
      mongoQuery = mongoQuery.limit(Math.max(1, Number(query.limit)));
    }

    return mongoQuery.exec();
  }

  async findById(id: string): Promise<MaintenanceDocument> {
    const item = await this.maintenanceModel
      .findById(id)
      .populate('tenantId', 'name email phone avatar')
      .populate('propertyId', 'name address')
      .populate('unitId', 'unitNumber')
      .populate('assignedManagerId', 'name email phone')
      .exec();

    if (!item) {
      throw new NotFoundException('Maintenance request not found');
    }
    return item;
  }

  async updateStatus(
    id: string,
    status: MaintenanceStatus,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    const item = await this.maintenanceModel.findById(id);
    if (!item) {
      throw new NotFoundException('Maintenance request not found');
    }

    item.status = status;
    if (status === MAINTENANCE_STATUS.COMPLETED) {
      item.completedAt = new Date();
    }

    const updated = await item.save();

    // Notify tenant
    const tenant = await this.userModel.findById(item.tenantId);
    if (tenant) {
      await this.notificationsService.create({
        userId: String(item.tenantId),
        organizationId: String(item.organizationId),
        type: NOTIFICATION_TYPE.MAINTENANCE_UPDATE,
        channel: NOTIFICATION_CHANNEL.IN_APP,
        title: `Maintenance Update: ${status.replace('_', ' ').toUpperCase()}`,
        message: `Your request "${item.title}" status has changed to ${status.replace('_', ' ')}.`,
        metadata: { maintenanceId: item.id, status },
      });

      if (tenant.email) {
        await this.emailService.sendMaintenanceNotification(
          tenant.email,
          item.title,
          status,
        );
      }
    }

    return updated;
  }

  async assignManager(
    id: string,
    dto: AssignManagerDto,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    const item = await this.maintenanceModel.findById(id);
    if (!item) {
      throw new NotFoundException('Maintenance request not found');
    }

    const manager = await this.userModel.findById(dto.managerId);
    if (!manager) {
      throw new NotFoundException('Manager user not found');
    }

    item.assignedManagerId = new Types.ObjectId(dto.managerId);
    if (item.status === MAINTENANCE_STATUS.OPEN) {
      item.status = MAINTENANCE_STATUS.ASSIGNED;
    }

    const updated = await item.save();

    // Notify assigned manager
    await this.notificationsService.create({
      userId: dto.managerId,
      organizationId: String(item.organizationId),
      type: NOTIFICATION_TYPE.MAINTENANCE_UPDATE,
      channel: NOTIFICATION_CHANNEL.IN_APP,
      title: 'New Maintenance Ticket Assigned',
      message: `You have been assigned to maintenance ticket: "${item.title}".`,
      metadata: { maintenanceId: item.id },
    });

    return updated;
  }

  async addInternalNote(
    id: string,
    dto: AddInternalNoteDto,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    const item = await this.maintenanceModel.findById(id);
    if (!item) {
      throw new NotFoundException('Maintenance request not found');
    }

    item.internalNotes.push({
      authorId: new Types.ObjectId(user.id),
      authorName: (user as any).name || user.email || 'Staff',
      text: dto.text,
      createdAt: new Date(),
    } as any);

    return item.save();
  }

  async update(
    id: string,
    dto: UpdateMaintenanceDto,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    const item = await this.maintenanceModel.findById(id);
    if (!item) {
      throw new NotFoundException('Maintenance request not found');
    }

    // ARCH-06 / AUTH-04 fix: tenant can only update their own request, and cannot override manager status
    if (user.role === 'tenant') {
      if (String(item.tenantId) !== String(user.id)) {
        throw new ForbiddenException('You can only update your own maintenance requests');
      }
      if (dto.status && dto.status !== item.status) {
        throw new ForbiddenException('Tenants cannot modify maintenance request status');
      }
    }

    if (dto.status) item.status = dto.status as any;
    if (dto.priority) item.priority = dto.priority as any;
    if (dto.title) item.title = dto.title;
    if (dto.description) item.description = dto.description;
    if (dto.images) item.images = dto.images;

    if (item.status === MAINTENANCE_STATUS.COMPLETED && !item.completedAt) {
      item.completedAt = new Date();
    }

    return item.save();
  }
}
