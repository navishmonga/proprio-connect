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
import { MaintenanceService } from './maintenance.service.js';
import {
  AddInternalNoteDto,
  AssignManagerDto,
  CreateMaintenanceDto,
} from './dto/create-maintenance.dto.js';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../../common/interfaces/index.js';
import type { MaintenanceStatus } from '../../common/constants/index.js';
import { USER_ROLES } from '../../common/constants/index.js';

@ApiTags('maintenance')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Post()
  @ApiOperation({ summary: 'Create maintenance request' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMaintenanceDto,
  ) {
    return this.maintenanceService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List maintenance requests (scoped to user org)' })
  @ApiQuery({ name: 'organizationId', required: false })
  @ApiQuery({ name: 'propertyId', required: false })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'assignedManagerId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'priority', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: any,
  ) {
    // AUTH-04 fix: default organizationId to the user's current org
    const orgId = query.organizationId || user.currentOrganizationId;
    return this.maintenanceService.findAll({ ...query, organizationId: orgId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get maintenance request details' })
  async findById(@Param('id') id: string) {
    return this.maintenanceService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update maintenance request details' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMaintenanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.update(id, dto, user);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update request workflow status (owner/manager only)' })
  // AUTH-04 fix: only owners/managers can change status
  @Roles(USER_ROLES.OWNER, USER_ROLES.MANAGER)
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: MaintenanceStatus,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.updateStatus(id, status, user);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Assign manager to request (owner/manager only)' })
  // AUTH-04 fix: only owners/managers can assign
  @Roles(USER_ROLES.OWNER, USER_ROLES.MANAGER)
  async assignManager(
    @Param('id') id: string,
    @Body() dto: AssignManagerDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.assignManager(id, dto, user);
  }

  @Post(':id/notes')
  @ApiOperation({ summary: 'Add internal note to request (owner/manager only)' })
  // AUTH-04 fix: only owners/managers can add internal notes
  @Roles(USER_ROLES.OWNER, USER_ROLES.MANAGER)
  async addNote(
    @Param('id') id: string,
    @Body() dto: AddInternalNoteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.addInternalNote(id, dto, user);
  }
}
