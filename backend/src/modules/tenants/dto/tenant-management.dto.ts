import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { LEASE_STATUS, type LeaseStatus } from '../../../common/constants/index.js';

export class CreateLeaseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca' })
  @IsMongoId()
  @IsNotEmpty()
  organizationId!: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109cb' })
  @IsMongoId()
  @IsNotEmpty()
  propertyId!: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109cc' })
  @IsMongoId()
  @IsNotEmpty()
  unitId!: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109cd' })
  @IsMongoId()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  @IsNotEmpty()
  startDate!: string;

  @ApiProperty({ example: '2027-01-01' })
  @IsDateString()
  @IsNotEmpty()
  endDate!: string;

  @ApiProperty({ example: 1850 })
  @IsNumber()
  @Min(0)
  monthlyRent!: number;

  @ApiProperty({ example: 1850, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  securityDeposit?: number;

  @ApiProperty({
    enum: Object.values(LEASE_STATUS),
    default: LEASE_STATUS.ACTIVE,
    required: false,
  })
  @IsEnum(Object.values(LEASE_STATUS))
  @IsOptional()
  status?: LeaseStatus;
}

export class AssignTenantDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109cd' })
  @IsMongoId()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109cc' })
  @IsMongoId()
  @IsNotEmpty()
  unitId!: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109cb' })
  @IsMongoId()
  @IsNotEmpty()
  propertyId!: string;

  @ApiProperty({ example: '2026-01-01', required: false })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ example: 'Initial move in note', required: false })
  @IsOptional()
  notes?: string;
}

export class MoveTenantDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ce' })
  @IsMongoId()
  @IsNotEmpty()
  newUnitId!: string;

  @ApiProperty({ example: '2026-06-01', required: false })
  @IsDateString()
  @IsOptional()
  moveDate?: string;

  @ApiProperty({ example: 'Moved to higher floor unit', required: false })
  @IsOptional()
  notes?: string;
}

export class UpdateTenantProfileDto {
  @ApiProperty({ example: 'John Doe', required: false })
  @IsOptional()
  name?: string;

  @ApiProperty({ example: '+1 (555) 123-4567', required: false })
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Software engineer living with family', required: false })
  @IsOptional()
  bio?: string;

  @ApiProperty({
    example: { name: 'Jane Doe', phone: '+1 (555) 987-6543', relationship: 'Spouse' },
    required: false,
  })
  @IsOptional()
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}
