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
import { PropertiesService } from './properties.service.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { CreateBuildingDto } from './dto/create-building.dto.js';
import { CreateUnitDto, UpdateUnitDto } from './dto/create-unit.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../../common/interfaces/index.js';

@ApiTags('properties')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  // PROPERTY ENDPOINTS
  @Post()
  @ApiOperation({ summary: 'Create a new property' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePropertyDto,
  ) {
    return this.propertiesService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List all properties with statistics' })
  @ApiQuery({ name: 'organizationId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(@Query() query: any, @CurrentUser() user?: AuthenticatedUser) {
    // API-04 fix: default organizationId to current user's org if not specified
    if (!query.organizationId && user?.currentOrganizationId) {
      query.organizationId = String(user.currentOrganizationId);
    }
    return this.propertiesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get property details with buildings and units' })
  async findById(@Param('id') id: string) {
    return this.propertiesService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update property details' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePropertyDto,
  ) {
    return this.propertiesService.update(id, dto, user);
  }

  @Patch(':id/archive')
  @ApiOperation({ summary: 'Archive property' })
  async archive(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.propertiesService.archive(id, user);
  }

  // BUILDING ENDPOINTS
  @Post(':id/buildings')
  @ApiOperation({ summary: 'Add building to property' })
  async createBuilding(
    @Param('id') propertyId: string,
    @Body() dto: CreateBuildingDto,
  ) {
    return this.propertiesService.createBuilding(propertyId, dto);
  }

  @Get(':id/buildings')
  @ApiOperation({ summary: 'List buildings of property' })
  async findBuildings(@Param('id') propertyId: string) {
    return this.propertiesService.findBuildings(propertyId);
  }

  @Get('buildings/:buildingId')
  @ApiOperation({ summary: 'Get building details' })
  async findBuildingById(@Param('buildingId') buildingId: string) {
    return this.propertiesService.findBuildingById(buildingId);
  }

  // UNIT ENDPOINTS
  @Post(':id/units')
  @ApiOperation({ summary: 'Create unit under property' })
  async createUnit(
    @Param('id') propertyId: string,
    @Body() dto: CreateUnitDto,
  ) {
    return this.propertiesService.createUnit(propertyId, dto);
  }

  @Get(':id/units')
  @ApiOperation({ summary: 'List units of property' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'buildingId', required: false })
  async findUnits(
    @Param('id') propertyId: string,
    @Query('status') status?: string,
    @Query('buildingId') buildingId?: string,
  ) {
    return this.propertiesService.findUnits(propertyId, { status, buildingId });
  }

  @Get('units/:unitId')
  @ApiOperation({ summary: 'Get unit details' })
  async findUnitById(@Param('unitId') unitId: string) {
    return this.propertiesService.findUnitById(unitId);
  }

  @Patch('units/:unitId')
  @ApiOperation({ summary: 'Update unit details or status (vacant/occupied/maintenance)' })
  async updateUnit(
    @Param('unitId') unitId: string,
    @Body() dto: UpdateUnitDto,
  ) {
    return this.propertiesService.updateUnit(unitId, dto);
  }
}
