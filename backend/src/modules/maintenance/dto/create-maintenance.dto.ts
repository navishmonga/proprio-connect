import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
  IsMongoId,
} from 'class-validator';
import {
  MAINTENANCE_CATEGORY,
  MAINTENANCE_PRIORITY,
  type MaintenanceCategory,
  type MaintenancePriority,
} from '../../../common/constants/index.js';

export class CreateMaintenanceDto {
  @ApiPropertyOptional({ example: '60d0fe4f5311236168a109ca', description: 'Property ID' })
  @IsMongoId()
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? undefined : value))
  propertyId?: string;

  @ApiPropertyOptional({ example: '60d0fe4f5311236168a109cc', description: 'Unit ID' })
  @IsMongoId()
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? undefined : value))
  unitId?: string;

  @ApiPropertyOptional({ example: '60d0fe4f5311236168a109cb', description: 'Organization ID' })
  @IsMongoId()
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? undefined : value))
  organizationId?: string;


  @ApiProperty({ example: 'Leaky Faucet', description: 'Issue title' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title!: string;

  @ApiProperty({
    example: 'The kitchen faucet is leaking continuously under the sink.',
    description: 'Detailed description',
  })
  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  description!: string;

  @ApiProperty({
    enum: Object.values(MAINTENANCE_CATEGORY),
    example: 'plumbing',
    description: 'Issue category',
  })
  @IsEnum(Object.values(MAINTENANCE_CATEGORY))
  category!: MaintenanceCategory;

  @ApiPropertyOptional({
    enum: Object.values(MAINTENANCE_PRIORITY),
    example: 'medium',
    description: 'Issue priority',
  })
  @IsOptional()
  @IsEnum(Object.values(MAINTENANCE_PRIORITY))
  priority?: MaintenancePriority;

  @ApiPropertyOptional({
    example: ['https://example.com/leak.jpg'],
    description: 'Issue images or photos',
  })
  @IsOptional()
  @IsArray()
  images?: string[];
}

export class AddInternalNoteDto {
  @ApiProperty({ example: 'Plumber contacted, scheduled for tomorrow 10am' })
  @IsString()
  @MinLength(2)
  text!: string;
}

export class AssignManagerDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ce' })
  @IsMongoId()
  managerId!: string;
}
