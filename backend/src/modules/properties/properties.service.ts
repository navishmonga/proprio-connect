import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Property, PropertyDocument } from './schemas/property.schema.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';
import { USER_ROLES, PROPERTY_STATUS } from '../../common/constants/index.js';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name) private propertyModel: Model<PropertyDocument>,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('PropertiesService');
  }

  async create(
    createPropertyDto: CreatePropertyDto,
    user: AuthenticatedUser,
  ): Promise<PropertyDocument> {
    if (user.role !== USER_ROLES.LANDLORD) {
      throw new ForbiddenException('Only landlords can create properties');
    }

    const property = new this.propertyModel({
      ...createPropertyDto,
      landlordId: new Types.ObjectId(user.id),
      status: PROPERTY_STATUS.AVAILABLE,
    });

    const savedProperty = await property.save();
    this.logger.log(`Property created: ${savedProperty.id} by ${user.email}`);
    return savedProperty;
  }

  async findAll(user: AuthenticatedUser): Promise<PropertyDocument[]> {
    if (user.role === USER_ROLES.LANDLORD) {
      return this.propertyModel
        .find({ landlordId: new Types.ObjectId(user.id) })
        .exec();
    } else {
      // Tenant sees properties they're associated with
      return this.propertyModel
        .find({ tenantId: new Types.ObjectId(user.id) })
        .exec();
    }
  }

  async findById(
    id: string,
    user: AuthenticatedUser,
  ): Promise<PropertyDocument> {
    const property = await this.propertyModel.findById(id).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // Authorization check
    const isOwner = property.landlordId.toString() === user.id;
    const isTenant = property.tenantId?.toString() === user.id;

    if (!isOwner && !isTenant) {
      throw new ForbiddenException('You do not have access to this property');
    }

    return property;
  }

  async update(
    id: string,
    updatePropertyDto: UpdatePropertyDto,
    user: AuthenticatedUser,
  ): Promise<PropertyDocument> {
    const property = await this.propertyModel.findById(id).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.landlordId.toString() !== user.id) {
      throw new ForbiddenException('Only the property owner can update it');
    }

    const updatedProperty = await this.propertyModel
      .findByIdAndUpdate(id, updatePropertyDto, { new: true })
      .exec();

    if (!updatedProperty) {
      throw new NotFoundException('Property not found');
    }

    this.logger.log(`Property updated: ${id} by ${user.email}`);
    return updatedProperty;
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const property = await this.propertyModel.findById(id).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.landlordId.toString() !== user.id) {
      throw new ForbiddenException(
        "You don't have permission to delete this property",
      );
    }

    await this.propertyModel.findByIdAndDelete(id).exec();
    this.logger.log(`Property deleted: ${id} by ${user.email}`);
  }

  async assignTenant(
    propertyId: string,
    tenantId: string,
    user: AuthenticatedUser,
  ): Promise<PropertyDocument> {
    const property = await this.propertyModel.findById(propertyId).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.landlordId.toString() !== user.id) {
      throw new ForbiddenException(
        'Only the property owner can assign tenants',
      );
    }

    const updatedProperty = await this.propertyModel
      .findByIdAndUpdate(
        propertyId,
        {
          tenantId: new Types.ObjectId(tenantId),
          status: PROPERTY_STATUS.OCCUPIED,
        },
        { new: true },
      )
      .exec();

    if (!updatedProperty) {
      throw new NotFoundException('Property not found');
    }

    this.logger.log(`Tenant ${tenantId} assigned to property ${propertyId}`);
    return updatedProperty;
  }

  async findByLandlordId(landlordId: string): Promise<PropertyDocument[]> {
    return this.propertyModel
      .find({ landlordId: new Types.ObjectId(landlordId) })
      .exec();
  }
}
