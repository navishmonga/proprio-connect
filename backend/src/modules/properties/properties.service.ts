import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Property, PropertyDocument } from './schemas/property.schema.js';
import { Building, BuildingDocument } from './schemas/building.schema.js';
import { Unit, UnitDocument } from './schemas/unit.schema.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { CreateBuildingDto } from './dto/create-building.dto.js';
import { CreateUnitDto, UpdateUnitDto } from './dto/create-unit.dto.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';
import { PROPERTY_STATUS, UNIT_STATUS } from '../../common/constants/index.js';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name)
    private propertyModel: Model<PropertyDocument>,
    @InjectModel(Building.name)
    private buildingModel: Model<BuildingDocument>,
    @InjectModel(Unit.name)
    private unitModel: Model<UnitDocument>,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('PropertiesService');
  }

  // PROPERTY CRUD
  async create(
    dto: CreatePropertyDto & { organizationId?: string },
    user: AuthenticatedUser,
  ): Promise<PropertyDocument> {
    const orgId = dto.organizationId || (user as any).currentOrganizationId;
    if (!orgId) {
      throw new ForbiddenException('An active organization is required to create a property');
    }

    const property = new this.propertyModel({
      ...dto,
      organizationId: new Types.ObjectId(orgId),
      ownerId: new Types.ObjectId(user.id),
      status: PROPERTY_STATUS.ACTIVE,
    });

    const saved = await property.save();
    this.logger.log(`Property created: ${saved.id} by ${user.email}`);
    return saved;
  }

  async findAll(query: {
    organizationId?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: any[]; total: number }> {
    const filter: Record<string, any> = {};

    if (query.organizationId) {
      filter.organizationId = new Types.ObjectId(query.organizationId);
    }
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { address: { $regex: query.search, $options: 'i' } },
        { city: { $regex: query.search, $options: 'i' } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const [properties, total] = await Promise.all([
      this.propertyModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.propertyModel.countDocuments(filter),
    ]);

    // PERF-01 fix: single aggregation query instead of 3 * N individual countDocuments queries
    const propertyIds = properties.map((p) => p._id);
    const unitStats = await this.unitModel.aggregate([
      { $match: { propertyId: { $in: propertyIds } } },
      {
        $group: {
          _id: '$propertyId',
          totalUnits: { $sum: 1 },
          occupiedUnits: {
            $sum: { $cond: [{ $eq: ['$status', UNIT_STATUS.OCCUPIED] }, 1, 0] },
          },
          vacantUnits: {
            $sum: { $cond: [{ $eq: ['$status', UNIT_STATUS.VACANT] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map<string, { totalUnits: number; occupiedUnits: number; vacantUnits: number }>();
    unitStats.forEach((s) => {
      statsMap.set(String(s._id), {
        totalUnits: s.totalUnits || 0,
        occupiedUnits: s.occupiedUnits || 0,
        vacantUnits: s.vacantUnits || 0,
      });
    });

    const propertiesWithStats = properties.map((prop) => {
      const stats = statsMap.get(String(prop._id)) || { totalUnits: 0, occupiedUnits: 0, vacantUnits: 0 };
      return {
        ...prop.toJSON(),
        stats: {
          ...stats,
          occupancyRate: stats.totalUnits > 0 ? Math.round((stats.occupiedUnits / stats.totalUnits) * 100) : 0,
        },
      };
    });

    return { data: propertiesWithStats, total };
  }

  async findById(id: string): Promise<any> {
    const property = await this.propertyModel.findById(id).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const [buildings, units] = await Promise.all([
      this.buildingModel.find({ propertyId: property._id }).exec(),
      this.unitModel.find({ propertyId: property._id }).populate('currentTenantId', 'name email phone').exec(),
    ]);

    const totalUnits = units.length;
    const occupiedUnits = units.filter((u) => u.status === UNIT_STATUS.OCCUPIED).length;

    return {
      ...property.toJSON(),
      buildings,
      units,
      stats: {
        totalUnits,
        occupiedUnits,
        vacantUnits: totalUnits - occupiedUnits,
        occupancyRate: totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0,
      },
    };
  }

  // ARCH-03 fix: expose raw lookup for other modules without exposing PropertyModel
  async findRawById(id: string | Types.ObjectId): Promise<PropertyDocument | null> {
    return this.propertyModel.findById(id).exec();
  }

  async update(
    id: string,
    dto: UpdatePropertyDto,
    user: AuthenticatedUser,
  ): Promise<PropertyDocument> {
    const property = await this.propertyModel.findById(id).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // AUTH-05 fix: verify the property belongs to the user's organization
    const userOrgId = user.currentOrganizationId;
    if (userOrgId && String(property.organizationId) !== String(userOrgId)) {
      throw new ForbiddenException('You do not have permission to update this property');
    }

    const updated = await this.propertyModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException('Property not found');
    }

    this.logger.log(`Property updated: ${id} by ${user.email}`);
    return updated;
  }

  async archive(id: string, user: AuthenticatedUser): Promise<PropertyDocument> {
    const property = await this.propertyModel.findById(id).exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // AUTH-05 fix: verify the property belongs to the user's organization
    const userOrgId = (user as any).currentOrganizationId;
    if (userOrgId && String(property.organizationId) !== String(userOrgId)) {
      throw new ForbiddenException('You do not have permission to archive this property');
    }

    property.status = PROPERTY_STATUS.ARCHIVED;
    const saved = await property.save();
    this.logger.log(`Property archived: ${id} by ${user.email}`);
    return saved;
  }

  // BUILDINGS
  async createBuilding(propertyId: string, dto: CreateBuildingDto): Promise<Building> {
    const property = await this.propertyModel.findById(propertyId);
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const building = new this.buildingModel({
      propertyId: new Types.ObjectId(propertyId),
      name: dto.name,
      description: dto.description || null,
      totalFloors: dto.totalFloors || 1,
    });

    return building.save();
  }

  async findBuildings(propertyId: string): Promise<Building[]> {
    return this.buildingModel
      .find({ propertyId: new Types.ObjectId(propertyId) })
      .sort({ createdAt: 1 })
      .exec();
  }

  async findBuildingById(id: string): Promise<Building> {
    const building = await this.buildingModel.findById(id).exec();
    if (!building) {
      throw new NotFoundException('Building not found');
    }
    return building;
  }

  // UNITS
  async createUnit(propertyId: string, dto: CreateUnitDto): Promise<Unit> {
    const property = await this.propertyModel.findById(propertyId);
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const unit = new this.unitModel({
      propertyId: new Types.ObjectId(propertyId),
      buildingId: dto.buildingId ? new Types.ObjectId(dto.buildingId) : null,
      unitNumber: dto.unitNumber,
      floor: dto.floor || 1,
      bedrooms: dto.bedrooms ?? 1,
      bathrooms: dto.bathrooms ?? 1,
      squareFeet: dto.squareFeet || 0,
      rentAmount: dto.rentAmount,
      status: dto.status || UNIT_STATUS.VACANT,
      description: dto.description || null,
      amenities: dto.amenities || [],
    });

    return unit.save();
  }

  async findUnits(propertyId: string, query?: { status?: string; buildingId?: string }): Promise<Unit[]> {
    const filter: Record<string, any> = {
      propertyId: new Types.ObjectId(propertyId),
    };

    if (query?.status) filter.status = query.status;
    if (query?.buildingId) filter.buildingId = new Types.ObjectId(query.buildingId);

    return this.unitModel
      .find(filter)
      .populate('buildingId', 'name')
      .populate('currentTenantId', 'name email phone')
      .sort({ unitNumber: 1 })
      .exec();
  }

  async findUnitById(unitId: string): Promise<Unit> {
    const unit = await this.unitModel
      .findById(unitId)
      .populate('buildingId')
      .populate('propertyId')
      .populate('currentTenantId', 'name email phone emergencyContact')
      .exec();

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }
    return unit;
  }

  async updateUnit(unitId: string, dto: UpdateUnitDto): Promise<Unit> {
    const unit = await this.unitModel
      .findByIdAndUpdate(unitId, dto, { new: true })
      .exec();

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }
    return unit;
  }
}
