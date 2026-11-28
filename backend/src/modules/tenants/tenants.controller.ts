import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { TenantsService } from './tenants.service.js';
import {
  AssignTenantDto,
  CreateLeaseDto,
  MoveTenantDto,
  UpdateTenantProfileDto,
} from './dto/tenant-management.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';
import { USER_ROLES } from '../../common/constants/index.js';

@ApiTags('tenants')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current tenant profile' })
  async getMyProfile(@CurrentUser() user: UserDocument) {
    return this.tenantsService.getProfile(user.id);
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get tenant profile by ID' })
  async getProfileById(@Param('id') id: string) {
    return this.tenantsService.getProfile(id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update tenant profile info and emergency contacts' })
  async updateProfile(
    @CurrentUser() user: UserDocument,
    @Body() dto: UpdateTenantProfileDto,
  ) {
    return this.tenantsService.updateProfile(user.id, dto);
  }

  @Post('assign')
  @ApiOperation({ summary: 'Assign tenant to a unit (owner/manager only)' })
  // AUTH-06 fix: only owners and managers can assign tenants to units
  @Roles(USER_ROLES.OWNER, USER_ROLES.MANAGER)
  async assignTenant(@Body() dto: AssignTenantDto) {
    return this.tenantsService.assignTenant(dto);
  }

  @Post('move/:tenantId/:unitId')
  @ApiOperation({ summary: 'Move tenant from current unit to new unit (owner/manager only)' })
  // AUTH-06 fix: only owners and managers can move tenants between units
  @Roles(USER_ROLES.OWNER, USER_ROLES.MANAGER)
  async moveTenant(
    @Param('tenantId') tenantId: string,
    @Param('unitId') unitId: string,
    @Body() dto: MoveTenantDto,
  ) {
    return this.tenantsService.moveTenant(tenantId, unitId, dto);
  }

  @Get('assignments')
  @ApiOperation({ summary: 'Get assignment history' })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'unitId', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAssignmentHistory(
    @Query('tenantId') tenantId?: string,
    @Query('unitId') unitId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.tenantsService.getAssignmentHistory(tenantId, unitId, page, limit);
  }

  @Post('leases')
  @ApiOperation({ summary: 'Create new lease agreement (owner/manager only)' })
  // AUTH-06 fix: only owners and managers can create lease agreements
  @Roles(USER_ROLES.OWNER, USER_ROLES.MANAGER)
  async createLease(@Body() dto: CreateLeaseDto) {
    return this.tenantsService.createLease(dto);
  }

  @Get('leases')
  @ApiOperation({ summary: 'List lease agreements' })
  @ApiQuery({ name: 'organizationId', required: false })
  @ApiQuery({ name: 'propertyId', required: false })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'status', required: false })
  async getLeases(@Query() query: any) {
    return this.tenantsService.getLeases(query);
  }

  @Post('leases/:id/documents')
  @ApiOperation({ summary: 'Attach document to lease' })
  async uploadLeaseDocument(
    @Param('id') id: string,
    @Body() body: { name: string; url: string },
  ) {
    return this.tenantsService.uploadLeaseDocument(id, body);
  }
}
