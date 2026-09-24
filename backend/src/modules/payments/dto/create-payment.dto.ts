import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsDateString, Min, IsMongoId } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 'prop-123', description: 'Property ID' })
  @IsMongoId()
  propertyId!: string;

  @ApiProperty({ example: 2500, description: 'Payment amount' })
  @IsNumber()
  @Min(0)
  amount!: number;

  @ApiProperty({ example: '2024-02-01T00:00:00Z', description: 'Due date' })
  @IsDateString()
  dueDate!: string;
}

