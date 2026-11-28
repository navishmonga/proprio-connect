import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Organization, OrganizationDocument } from './schemas/organization.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';
import { USER_ROLES } from '../../common/constants/index.js';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization.name)
    private readonly orgModel: Model<OrganizationDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(userId: string, dto: CreateOrganizationDto): Promise<Organization> {
    const slug =
      dto.slug ||
      dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
        '-' +
        Math.floor(1000 + Math.random() * 9000);

    const existingSlug = await this.orgModel.findOne({ slug });
    if (existingSlug) {
      throw new BadRequestException('Organization with this slug already exists');
    }

    const org = new this.orgModel({
      name: dto.name,
      slug,
      ownerId: new Types.ObjectId(userId),
      members: [
        {
          user: new Types.ObjectId(userId),
          role: USER_ROLES.OWNER,
          joinedAt: new Date(),
        },
      ],
    });

    const saved = await org.save();

    // Set currentOrganizationId if user doesn't have one
    await this.userModel.findByIdAndUpdate(userId, {
      currentOrganizationId: saved._id,
    });

    return saved;
  }

  async findAllForUser(userId: string): Promise<Organization[]> {
    const userObjId = new Types.ObjectId(userId);
    return this.orgModel
      .find({
        $or: [{ ownerId: userObjId }, { 'members.user': userObjId }],
      })
      .populate('members.user', 'name email avatar role')
      .exec();
  }

  async findById(orgId: string, requestingUserId?: string): Promise<OrganizationDocument> {
    if (!Types.ObjectId.isValid(orgId)) {
      throw new BadRequestException('Invalid organization ID');
    }
    const org = await this.orgModel
      .findById(orgId)
      .populate('members.user', 'name email avatar role emergencyContact phone')
      .exec();
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    // AUTH-03 fix: only members/owners of this org can see its details
    if (requestingUserId) {
      const isMember =
        String(org.ownerId) === requestingUserId ||
        org.members.some((m) => String(m.user?._id || m.user) === requestingUserId);
      if (!isMember) {
        throw new ForbiddenException('You do not have access to this organization');
      }
    }
    return org;
  }

  async switchOrganization(userId: string, orgId: string): Promise<{ success: boolean; organization: Organization }> {
    const org = await this.findById(orgId);
    const userObjId = new Types.ObjectId(userId);
    const isMember =
      String(org.ownerId) === userId ||
      org.members.some((m) => String(m.user?._id || m.user) === userId);

    if (!isMember) {
      throw new ForbiddenException('You do not belong to this organization');
    }

    await this.userModel.findByIdAndUpdate(userId, {
      currentOrganizationId: new Types.ObjectId(orgId),
    });

    return { success: true, organization: org };
  }

  async addMember(
    orgId: string,
    currentUserId: string,
    dto: AddMemberDto,
  ): Promise<Organization> {
    const org = await this.findById(orgId);

    // Permission check
    const isOwner = String(org.ownerId) === currentUserId;
    const isManager = org.members.some(
      (m) => String(m.user?._id || m.user) === currentUserId && m.role === USER_ROLES.MANAGER,
    );

    if (!isOwner && !isManager) {
      throw new ForbiddenException('Only owners or managers can add members');
    }

    const targetUser = await this.userModel.findOne({ email: dto.email.toLowerCase() });
    if (!targetUser) {
      throw new NotFoundException(`No user found with email ${dto.email}`);
    }

    const alreadyMember = org.members.some(
      (m) => String(m.user?._id || m.user) === String(targetUser._id),
    );
    if (alreadyMember) {
      throw new BadRequestException('User is already a member of this organization');
    }

    org.members.push({
      user: targetUser._id as Types.ObjectId,
      role: dto.role,
      joinedAt: new Date(),
    });

    if (!targetUser.currentOrganizationId) {
      await this.userModel.findByIdAndUpdate(targetUser._id, {
        currentOrganizationId: org._id,
      });
    }

    return org.save();
  }

  async removeMember(
    orgId: string,
    currentUserId: string,
    targetUserId: string,
  ): Promise<Organization> {
    const org = await this.findById(orgId);

    if (String(org.ownerId) !== currentUserId) {
      throw new ForbiddenException('Only organization owner can remove members');
    }

    if (String(org.ownerId) === targetUserId) {
      throw new BadRequestException('Cannot remove organization owner');
    }

    org.members = org.members.filter(
      (m) => String(m.user?._id || m.user) !== targetUserId,
    );

    return org.save();
  }

  async getMembers(orgId: string) {
    const org = await this.findById(orgId);
    return org.members;
  }
}
