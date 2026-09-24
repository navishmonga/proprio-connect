import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { MaintenanceService } from './maintenance.service.js';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto.js';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';

@ApiTags('maintenance')
@Controller('maintenance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new maintenance request (tenant only)' })
  @ApiResponse({ status: 201, description: 'Maintenance request created' })
  @ApiResponse({ status: 403, description: 'Only tenants can create requests' })
  async create(
    @Body() createMaintenanceDto: CreateMaintenanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.create(createMaintenanceDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all maintenance requests' })
  @ApiQuery({
    name: 'propertyId',
    required: false,
    description: 'Filter by property ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns list of maintenance requests',
  })
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.maintenanceService.findAll(user, propertyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get maintenance request by ID' })
  @ApiResponse({ status: 200, description: 'Returns the maintenance request' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.findById(id, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update maintenance request' })
  @ApiResponse({ status: 200, description: 'Request updated successfully' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async update(
    @Param('id') id: string,
    @Body() updateMaintenanceDto: UpdateMaintenanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.maintenanceService.update(id, updateMaintenanceDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete maintenance request' })
  @ApiResponse({ status: 200, description: 'Request deleted successfully' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.maintenanceService.remove(id, user);
    return { message: 'Maintenance request deleted successfully' };
  }
}
