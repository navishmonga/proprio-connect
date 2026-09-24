import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
  IsUrl,
  IsMongoId,
} from 'class-validator';
import {
  MAINTENANCE_CATEGORY,
  MAINTENANCE_PRIORITY,
  type MaintenanceCategory,
  type MaintenancePriority,
} from '../../../common/constants/index.js';

export class CreateMaintenanceDto {
  @ApiProperty({ example: 'prop-123', description: 'Property ID' })
  @IsMongoId()
  propertyId!: string;

  @ApiProperty({ example: 'Leaky Faucet', description: 'Issue title' })
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title!: string;

  @ApiProperty({
    example: 'The kitchen faucet is leaking continuously',
    description: 'Detailed description',
  })
  @IsString()
  @MinLength(10)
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
    description: 'Issue images',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];
}
