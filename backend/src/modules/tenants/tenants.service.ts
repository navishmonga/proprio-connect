import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { Unit, UnitDocument } from '../properties/schemas/unit.schema.js';
import {
  UnitAssignment,
  UnitAssignmentDocument,
} from './schemas/unit-assignment.schema.js';
import { Lease, LeaseDocument } from './schemas/lease.schema.js';
import {
  AssignTenantDto,
  CreateLeaseDto,
  MoveTenantDto,
  UpdateTenantProfileDto,
} from './dto/tenant-management.dto.js';
import { UNIT_STATUS } from '../../common/constants/index.js';

@Injectable()
export class TenantsService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Unit.name)
    private readonly unitModel: Model<UnitDocument>,
    @InjectModel(UnitAssignment.name)
    private readonly assignmentModel: Model<UnitAssignmentDocument>,
    @InjectModel(Lease.name)
    private readonly leaseModel: Model<LeaseDocument>,
  ) {}

  async getProfile(tenantId: string) {
    const user = await this.userModel.findById(tenantId);
    if (!user) {
      throw new NotFoundException('Tenant not found');
    }

    const currentAssignment = await this.assignmentModel
      .findOne({ tenantId: new Types.ObjectId(tenantId), status: 'active' })
      .populate('unitId')
      .populate('propertyId')
      .exec();

    const activeLease = await this.leaseModel
      .findOne({ tenantId: new Types.ObjectId(tenantId), status: 'active' })
      .populate('unitId')
      .populate('propertyId')
      .exec();

    return {
      user,
      currentAssignment,
      activeLease,
    };
  }

  async updateProfile(tenantId: string, dto: UpdateTenantProfileDto) {
    const user = await this.userModel.findById(tenantId);
    if (!user) {
      throw new NotFoundException('Tenant not found');
    }

    if (dto.name) user.name = dto.name;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.bio !== undefined) user.bio = dto.bio;
    if (dto.emergencyContact) {
      user.emergencyContact = {
        name: dto.emergencyContact.name || '',
        phone: dto.emergencyContact.phone || '',
        relationship: dto.emergencyContact.relationship || '',
      };
    }

    return user.save();
  }

  async assignTenant(dto: AssignTenantDto): Promise<UnitAssignment> {
    const unit = await this.unitModel.findById(dto.unitId);
    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    // BUG-02 fix: prevent assigning to an already occupied unit
    if (unit.status === UNIT_STATUS.OCCUPIED) {
      throw new BadRequestException(
        'This unit is already occupied. Please move the current tenant out first before assigning a new one.',
      );
    }

    // Update unit status to occupied
    unit.status = UNIT_STATUS.OCCUPIED;
    unit.currentTenantId = new Types.ObjectId(dto.tenantId);
    await unit.save();

    // Close any previous active assignments for this tenant
    await this.assignmentModel.updateMany(
      { tenantId: new Types.ObjectId(dto.tenantId), status: 'active' },
      { status: 'moved', endDate: new Date() },
    );

    const assignment = new this.assignmentModel({
      tenantId: new Types.ObjectId(dto.tenantId),
      unitId: new Types.ObjectId(dto.unitId),
      propertyId: new Types.ObjectId(dto.propertyId),
      startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
      status: 'active',
      notes: dto.notes || null,
    });

    return assignment.save();
  }

  async moveTenant(
    tenantId: string,
    currentUnitId: string,
    dto: MoveTenantDto,
  ): Promise<UnitAssignment> {
    const currentUnit = await this.unitModel.findById(currentUnitId);
    const newUnit = await this.unitModel.findById(dto.newUnitId);

    if (!newUnit) {
      throw new NotFoundException('Destination unit not found');
    }

    const moveDate = dto.moveDate ? new Date(dto.moveDate) : new Date();

    // Free up old unit
    if (currentUnit) {
      currentUnit.status = UNIT_STATUS.VACANT;
      currentUnit.currentTenantId = null;
      await currentUnit.save();
    }

    // Occupy new unit
    newUnit.status = UNIT_STATUS.OCCUPIED;
    newUnit.currentTenantId = new Types.ObjectId(tenantId);
    await newUnit.save();

    // End current assignment
    await this.assignmentModel.updateOne(
      {
        tenantId: new Types.ObjectId(tenantId),
        unitId: new Types.ObjectId(currentUnitId),
        status: 'active',
      },
      {
        status: 'moved',
        endDate: moveDate,
      },
    );

    // Create new assignment
    const newAssignment = new this.assignmentModel({
      tenantId: new Types.ObjectId(tenantId),
      unitId: new Types.ObjectId(dto.newUnitId),
      propertyId: newUnit.propertyId,
      startDate: moveDate,
      status: 'active',
      notes: dto.notes || 'Moved from previous unit',
    });

    return newAssignment.save();
  }

  async getAssignmentHistory(tenantId?: string, unitId?: string, page?: number, limit?: number) {
    const filter: Record<string, any> = {};
    if (tenantId) filter.tenantId = new Types.ObjectId(tenantId);
    if (unitId) filter.unitId = new Types.ObjectId(unitId);

    let mongoQuery = this.assignmentModel
      .find(filter)
      .populate('tenantId', 'name email phone')
      .populate('unitId', 'unitNumber floor rentAmount')
      .populate('propertyId', 'name address')
      .sort({ startDate: -1 });

    if (page && limit) {
      mongoQuery = mongoQuery.skip((Math.max(1, page) - 1) * limit).limit(limit);
    } else if (limit) {
      mongoQuery = mongoQuery.limit(limit);
    }

    return mongoQuery.exec();
  }

  async createLease(dto: CreateLeaseDto): Promise<Lease> {
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    // BUG-08 fix: ensure end date is strictly after start date
    if (endDate <= startDate) {
      throw new BadRequestException('Lease end date must be after the start date');
    }

    const lease = new this.leaseModel({
      organizationId: new Types.ObjectId(dto.organizationId),
      propertyId: new Types.ObjectId(dto.propertyId),
      unitId: new Types.ObjectId(dto.unitId),
      tenantId: new Types.ObjectId(dto.tenantId),
      startDate,
      endDate,
      monthlyRent: dto.monthlyRent,
      securityDeposit: dto.securityDeposit || 0,
      status: dto.status || 'active',
      documents: [],
    });

    const saved = await lease.save();

    // Ensure unit is occupied by this tenant
    await this.unitModel.findByIdAndUpdate(dto.unitId, {
      status: UNIT_STATUS.OCCUPIED,
      currentTenantId: new Types.ObjectId(dto.tenantId),
    });

    return saved;
  }

  async getLeases(query: {
    organizationId?: string;
    propertyId?: string;
    tenantId?: string;
    unitId?: string;
    status?: string;
  }) {
    const filter: Record<string, any> = {};
    if (query.organizationId) filter.organizationId = new Types.ObjectId(query.organizationId);
    if (query.propertyId) filter.propertyId = new Types.ObjectId(query.propertyId);
    if (query.tenantId) filter.tenantId = new Types.ObjectId(query.tenantId);
    if (query.unitId) filter.unitId = new Types.ObjectId(query.unitId);
    if (query.status) filter.status = query.status;

    return this.leaseModel
      .find(filter)
      .populate('tenantId', 'name email phone emergencyContact')
      .populate('unitId', 'unitNumber rentAmount floor')
      .populate('propertyId', 'name address')
      .sort({ createdAt: -1 })
      .exec();
  }

  async uploadLeaseDocument(
    leaseId: string,
    doc: { name: string; url: string },
  ): Promise<Lease> {
    const lease = await this.leaseModel.findById(leaseId);
    if (!lease) {
      throw new NotFoundException('Lease not found');
    }

    lease.documents.push({
      name: doc.name,
      url: doc.url,
      uploadedAt: new Date(),
    });

    return lease.save();
  }
}
