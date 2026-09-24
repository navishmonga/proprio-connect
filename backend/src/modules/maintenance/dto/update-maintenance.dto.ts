import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
  IsUrl,
  IsDateString,
  IsMongoId,
} from 'class-validator';
import {
  MAINTENANCE_STATUS,
  MAINTENANCE_PRIORITY,
  MAINTENANCE_CATEGORY,
  type MaintenanceStatus,
  type MaintenancePriority,
  type MaintenanceCategory,
} from '../../../common/constants/index.js';

export class UpdateMaintenanceDto {
  @ApiPropertyOptional({ example: 'Updated Title', description: 'Issue title' })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title?: string;

  @ApiPropertyOptional({
    example: 'Updated description',
    description: 'Detailed description',
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({
    enum: Object.values(MAINTENANCE_CATEGORY),
    example: 'electrical',
    description: 'Issue category',
  })
  @IsOptional()
  @IsEnum(Object.values(MAINTENANCE_CATEGORY))
  category?: MaintenanceCategory;

  @ApiPropertyOptional({
    enum: Object.values(MAINTENANCE_PRIORITY),
    example: 'high',
    description: 'Issue priority',
  })
  @IsOptional()
  @IsEnum(Object.values(MAINTENANCE_PRIORITY))
  priority?: MaintenancePriority;

  @ApiPropertyOptional({
    enum: Object.values(MAINTENANCE_STATUS),
    example: 'in-progress',
    description: 'Issue status',
  })
  @IsOptional()
  @IsEnum(Object.values(MAINTENANCE_STATUS))
  status?: MaintenanceStatus;

  @ApiPropertyOptional({
    example: ['https://example.com/image.jpg'],
    description: 'Issue images',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];

  @ApiPropertyOptional({
    example: '2024-01-20T10:00:00Z',
    description: 'Scheduled date for repair',
  })
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @ApiPropertyOptional({
    example: 'contractor-789',
    description: 'Assigned contractor ID',
  })
  @IsOptional()
  @IsMongoId()
  assignedTo?: string;

  @ApiPropertyOptional({
    example: 'Plumber scheduled for next week',
    description: 'Notes',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
