import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
  IsUrl,
  IsMongoId,
} from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({ example: 'user-123', description: 'Receiver user ID' })
  @IsMongoId()
  receiverId!: string;

  @ApiProperty({
    example: 'Hello, I have a question about the property',
    description: 'Message content',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content!: string;

  @ApiPropertyOptional({
    example: ['https://example.com/document.pdf'],
    description: 'Attachment URLs',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  attachments?: string[];
}
