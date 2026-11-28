import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { UNIT_STATUS, type UnitStatus } from '../../../common/constants/index.js';

export class CreateUnitDto {
  @ApiPropertyOptional({ example: '60d0fe4f5311236168a109ca' })
  @IsMongoId()
  @IsOptional()
  buildingId?: string;

  @ApiProperty({ example: '101' })
  @IsString()
  @IsNotEmpty()
  unitNumber!: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsNumber()
  @IsOptional()
  floor?: number;

  @ApiPropertyOptional({ example: 2, default: 1 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bedrooms?: number;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bathrooms?: number;

  @ApiPropertyOptional({ example: 850, default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  squareFeet?: number;

  @ApiProperty({ example: 1600 })
  @IsNumber()
  @Min(0)
  rentAmount!: number;

  @ApiPropertyOptional({
    enum: Object.values(UNIT_STATUS),
    default: UNIT_STATUS.VACANT,
  })
  @IsEnum(Object.values(UNIT_STATUS))
  @IsOptional()
  status?: UnitStatus;

  @ApiPropertyOptional({ example: 'Spacious corner unit with balcony' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: ['Balcony', 'In-unit Laundry'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[];
}

export class UpdateUnitDto {
  @ApiPropertyOptional({ example: '60d0fe4f5311236168a109ca' })
  @IsMongoId()
  @IsOptional()
  buildingId?: string;

  @ApiPropertyOptional({ example: '101' })
  @IsString()
  @IsOptional()
  unitNumber?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  floor?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bedrooms?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bathrooms?: number;

  @ApiPropertyOptional({ example: 850 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  squareFeet?: number;

  @ApiPropertyOptional({ example: 1600 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  rentAmount?: number;

  @ApiPropertyOptional({
    enum: Object.values(UNIT_STATUS),
  })
  @IsEnum(Object.values(UNIT_STATUS))
  @IsOptional()
  status?: UnitStatus;

  @ApiPropertyOptional({ example: 'Spacious corner unit with balcony' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: ['Balcony', 'In-unit Laundry'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[];
}
