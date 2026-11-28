import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ReportsService } from './reports.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@ApiTags('reports')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard/owner')
  @ApiOperation({ summary: 'Get Owner Dashboard metrics (properties, occupancy, monthly rent, outstanding payments)' })
  @ApiQuery({ name: 'organizationId', required: true })
  async getOwnerDashboard(@Query('organizationId') orgId: string) {
    return this.reportsService.getOwnerDashboard(orgId);
  }

  @Get('dashboard/manager')
  @ApiOperation({ summary: 'Get Manager Dashboard metrics (open maintenance, upcoming leases, overdue payments)' })
  @ApiQuery({ name: 'organizationId', required: true })
  async getManagerDashboard(@Query('organizationId') orgId: string) {
    return this.reportsService.getManagerDashboard(orgId);
  }

  @Get('rent-collection')
  @ApiOperation({ summary: 'Get Rent Collection report' })
  @ApiQuery({ name: 'organizationId', required: true })
  async getRentCollection(@Query('organizationId') orgId: string) {
    return this.reportsService.getRentCollectionReport(orgId);
  }

  @Get('occupancy')
  @ApiOperation({ summary: 'Get Occupancy report by property' })
  @ApiQuery({ name: 'organizationId', required: true })
  async getOccupancy(@Query('organizationId') orgId: string) {
    return this.reportsService.getOccupancyReport(orgId);
  }

  @Get('maintenance-summary')
  @ApiOperation({ summary: 'Get Maintenance Summary report' })
  @ApiQuery({ name: 'organizationId', required: true })
  async getMaintenanceSummary(@Query('organizationId') orgId: string) {
    return this.reportsService.getMaintenanceSummaryReport(orgId);
  }
}
