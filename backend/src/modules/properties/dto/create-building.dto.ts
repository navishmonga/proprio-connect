import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateBuildingDto {
  @ApiProperty({ example: 'Building A - North Wing' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Main residential tower' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 4, default: 1 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  totalFloors?: number;
}
