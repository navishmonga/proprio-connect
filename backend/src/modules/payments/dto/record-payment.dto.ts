import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import {
  PAYMENT_METHOD,
  type PaymentMethod,
} from '../../../common/constants/index.js';

export class RecordPaymentDto {
  @ApiProperty({ description: 'Organization ID' })
  @IsMongoId()
  organizationId!: string;

  @ApiPropertyOptional({ description: 'Associated Rent Schedule ID' })
  @IsOptional()
  @IsMongoId()
  rentScheduleId?: string;

  @ApiProperty({ description: 'Property ID' })
  @IsMongoId()
  propertyId!: string;

  @ApiPropertyOptional({ description: 'Unit ID' })
  @IsOptional()
  @IsMongoId()
  unitId?: string;

  @ApiProperty({ description: 'Tenant User ID' })
  @IsMongoId()
  tenantId!: string;

  @ApiProperty({ description: 'Payment amount in dollars/cents' })
  @IsNumber()
  @IsPositive()
  amount!: number;

  @ApiPropertyOptional({
    description: 'Payment method',
    enum: Object.values(PAYMENT_METHOD),
  })
  @IsOptional()
  @IsEnum(PAYMENT_METHOD)
  method?: PaymentMethod;

  @ApiPropertyOptional({ description: 'Optional payment notes or memo' })
  @IsOptional()
  @IsString()
  notes?: string;
}
