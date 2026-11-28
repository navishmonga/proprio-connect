import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service.js';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../../common/interfaces/index.js';

@ApiTags('organizations')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new organization' })
  @ApiResponse({ status: 201, description: 'Organization created successfully' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateOrganizationDto,
  ) {
    return this.orgsService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all organizations for current user' })
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.orgsService.findAllForUser(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization details by ID (members only)' })
  // AUTH-03 fix: pass userId so service can verify membership
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orgsService.findById(id, user.id);
  }

  @Post(':id/switch')
  @ApiOperation({ summary: 'Switch current active organization' })
  async switchOrg(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orgsService.switchOrganization(user.id, id);
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Add member to organization' })
  async addMember(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AddMemberDto,
  ) {
    return this.orgsService.addMember(id, user.id, dto);
  }

  @Delete(':id/members/:userId')
  @ApiOperation({ summary: 'Remove member from organization' })
  async removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orgsService.removeMember(id, user.id, userId);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'List organization members (members only)' })
  // AUTH-03/MISS-05 fix: pass userId to enforce membership check
  async getMembers(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.orgsService.findById(id, user.id); // throws if not a member
    return this.orgsService.getMembers(id);
  }
}
