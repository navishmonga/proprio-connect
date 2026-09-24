import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsArray,
  Min,
  MinLength,
  MaxLength,
  IsUrl,
} from 'class-validator';
import {
  PROPERTY_TYPES,
  PROPERTY_STATUS,
  type PropertyType,
  type PropertyStatus,
} from '../../../common/constants/index.js';

export class UpdatePropertyDto {
  @ApiPropertyOptional({
    example: 'Updated Property Name',
    description: 'Property name',
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: '456 Oak St', description: 'Street address' })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  address?: string;

  @ApiPropertyOptional({ example: 'Los Angeles', description: 'City' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ example: 'CA', description: 'State' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  state?: string;

  @ApiPropertyOptional({ example: '90001', description: 'ZIP code' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  zipCode?: string;

  @ApiPropertyOptional({
    enum: Object.values(PROPERTY_TYPES),
    example: 'house',
    description: 'Property type',
  })
  @IsOptional()
  @IsEnum(Object.values(PROPERTY_TYPES))
  type?: PropertyType;

  @ApiPropertyOptional({ example: 3, description: 'Number of bedrooms' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  bedrooms?: number;

  @ApiPropertyOptional({ example: 2, description: 'Number of bathrooms' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  bathrooms?: number;

  @ApiPropertyOptional({ example: 1500, description: 'Square feet' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  squareFeet?: number;

  @ApiPropertyOptional({ example: 2800, description: 'Monthly rent amount' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rent?: number;

  @ApiPropertyOptional({
    enum: Object.values(PROPERTY_STATUS),
    example: 'occupied',
    description: 'Property status',
  })
  @IsOptional()
  @IsEnum(Object.values(PROPERTY_STATUS))
  status?: PropertyStatus;

  @ApiPropertyOptional({
    example: ['https://example.com/image1.jpg'],
    description: 'Property images',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];

  @ApiPropertyOptional({
    example: 'Updated description',
    description: 'Description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({
    example: ['parking', 'gym'],
    description: 'Amenities',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];
}
