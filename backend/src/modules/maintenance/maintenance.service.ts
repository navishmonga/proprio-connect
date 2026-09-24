import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Maintenance,
  MaintenanceDocument,
} from './schemas/maintenance.schema.js';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto.js';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto.js';
import { PropertiesService } from '../properties/properties.service.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';
import {
  USER_ROLES,
  MAINTENANCE_STATUS,
} from '../../common/constants/index.js';

type MaintenanceFilter = {
  propertyId?: Types.ObjectId | { $in: Types.ObjectId[] };
  tenantId?: Types.ObjectId;
};

@Injectable()
export class MaintenanceService {
  constructor(
    @InjectModel(Maintenance.name)
    private maintenanceModel: Model<MaintenanceDocument>,
    private readonly propertiesService: PropertiesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('MaintenanceService');
  }

  async create(
    createMaintenanceDto: CreateMaintenanceDto,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    if (user.role !== USER_ROLES.TENANT) {
      throw new ForbiddenException(
        'Only tenants can create maintenance requests',
      );
    }

    // Verify tenant has access to this property
    await this.propertiesService.findById(
      createMaintenanceDto.propertyId,
      user,
    );

    const maintenance = new this.maintenanceModel({
      ...createMaintenanceDto,
      propertyId: new Types.ObjectId(createMaintenanceDto.propertyId),
      tenantId: new Types.ObjectId(user.id),
      status: MAINTENANCE_STATUS.SUBMITTED,
    });

    const savedMaintenance = await maintenance.save();
    this.logger.log(
      `Maintenance request created: ${savedMaintenance.id} by ${user.email}`,
    );
    return savedMaintenance;
  }

  async findAll(
    user: AuthenticatedUser,
    propertyId?: string,
  ): Promise<MaintenanceDocument[]> {
    const filter: MaintenanceFilter = {};

    if (propertyId) {
      filter.propertyId = new Types.ObjectId(propertyId);
    }

    if (user.role === USER_ROLES.LANDLORD) {
      // Get all properties owned by landlord
      const properties = await this.propertiesService.findByLandlordId(user.id);
      const propertyIds = properties.map((p) => new Types.ObjectId(p.id));

      if (propertyId) {
        // Verify landlord owns this property
        if (!propertyIds.some((id) => id.toString() === propertyId)) {
          throw new ForbiddenException(
            'You do not have access to this property',
          );
        }
      } else {
        filter.propertyId = { $in: propertyIds };
      }
    } else {
      // Tenant sees only their requests
      filter.tenantId = new Types.ObjectId(user.id);
    }

    return this.maintenanceModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findById(
    id: string,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    const maintenance = await this.maintenanceModel.findById(id).exec();
    if (!maintenance) {
      throw new NotFoundException('Maintenance request not found');
    }

    await this.checkAccess(maintenance, user);
    return maintenance;
  }

  async update(
    id: string,
    updateMaintenanceDto: UpdateMaintenanceDto,
    user: AuthenticatedUser,
  ): Promise<MaintenanceDocument> {
    const maintenance = await this.maintenanceModel.findById(id).exec();
    if (!maintenance) {
      throw new NotFoundException('Maintenance request not found');
    }

    await this.checkAccess(maintenance, user);

    // Handle status-specific updates
    const updateData: Record<string, unknown> = { ...updateMaintenanceDto };

    if (updateMaintenanceDto.status === MAINTENANCE_STATUS.COMPLETED) {
      updateData.completedDate = new Date();
    }

    if (updateMaintenanceDto.scheduledDate) {
      updateData.scheduledDate = new Date(updateMaintenanceDto.scheduledDate);
    }

    if (updateMaintenanceDto.assignedTo) {
      updateData.assignedTo = new Types.ObjectId(
        updateMaintenanceDto.assignedTo,
      );
    }

    const updatedMaintenance = await this.maintenanceModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedMaintenance) {
      throw new NotFoundException('Maintenance request not found');
    }

    this.logger.log(`Maintenance request updated: ${id} by ${user.email}`);
    return updatedMaintenance;
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const maintenance = await this.maintenanceModel.findById(id).exec();
    if (!maintenance) {
      throw new NotFoundException('Maintenance request not found');
    }

    await this.checkAccess(maintenance, user);

    await this.maintenanceModel.findByIdAndDelete(id).exec();
    this.logger.log(`Maintenance request deleted: ${id} by ${user.email}`);
  }

  private async checkAccess(
    maintenance: MaintenanceDocument,
    user: AuthenticatedUser,
  ): Promise<void> {
    if (user.role === USER_ROLES.TENANT) {
      if (maintenance.tenantId.toString() !== user.id) {
        throw new ForbiddenException(
          'You do not have access to this maintenance request',
        );
      }
    } else if (user.role === USER_ROLES.LANDLORD) {
      // Check if landlord owns the property
      const properties = await this.propertiesService.findByLandlordId(user.id);
      const propertyIds = properties.map((p) => p.id);
      if (!propertyIds.includes(maintenance.propertyId.toString())) {
        throw new ForbiddenException(
          'You do not have access to this maintenance request',
        );
      }
    }
  }
}
