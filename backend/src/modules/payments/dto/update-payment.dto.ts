import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsDateString, IsString } from 'class-validator';
import {
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  type PaymentStatus,
  type PaymentMethod,
} from '../../../common/constants/index.js';

export class UpdatePaymentDto {
  @ApiPropertyOptional({
    enum: Object.values(PAYMENT_STATUS),
    example: 'paid',
    description: 'Payment status',
  })
  @IsOptional()
  @IsEnum(Object.values(PAYMENT_STATUS))
  status?: PaymentStatus;

  @ApiPropertyOptional({ example: '2024-01-28T14:30:00Z', description: 'Date payment was made' })
  @IsOptional()
  @IsDateString()
  paidDate?: string;

  @ApiPropertyOptional({
    enum: Object.values(PAYMENT_METHOD),
    example: 'bank_transfer',
    description: 'Payment method',
  })
  @IsOptional()
  @IsEnum(Object.values(PAYMENT_METHOD))
  method?: PaymentMethod;

  @ApiPropertyOptional({ example: 'txn-789', description: 'Transaction ID' })
  @IsOptional()
  @IsString()
  transactionId?: string;
}

