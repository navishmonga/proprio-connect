import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  type PropertyType,
} from '../../../common/constants/index.js';

export class CreatePropertyDto {
  @ApiProperty({ example: 'Sunset Apartments', description: 'Property name' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: '123 Main St', description: 'Street address' })
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  address!: string;

  @ApiProperty({ example: 'San Francisco', description: 'City' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city!: string;

  @ApiProperty({ example: 'CA', description: 'State' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  state!: string;

  @ApiProperty({ example: '94102', description: 'ZIP code' })
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  zipCode!: string;

  @ApiProperty({
    enum: Object.values(PROPERTY_TYPES),
    example: 'apartment',
    description: 'Property type',
  })
  @IsEnum(Object.values(PROPERTY_TYPES))
  type!: PropertyType;

  @ApiProperty({ example: 2, description: 'Number of bedrooms' })
  @IsNumber()
  @Min(0)
  bedrooms!: number;

  @ApiProperty({ example: 1.5, description: 'Number of bathrooms' })
  @IsNumber()
  @Min(0)
  bathrooms!: number;

  @ApiPropertyOptional({ example: 1200, description: 'Square feet' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  squareFeet?: number;

  @ApiProperty({ example: 2500, description: 'Monthly rent amount' })
  @IsNumber()
  @Min(0)
  rent!: number;

  @ApiPropertyOptional({
    example: ['https://example.com/image1.jpg'],
    description: 'Property images',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];

  @ApiPropertyOptional({
    example: 'Beautiful apartment in downtown',
    description: 'Description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({
    example: ['parking', 'gym', 'pool'],
    description: 'Amenities',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];
}
