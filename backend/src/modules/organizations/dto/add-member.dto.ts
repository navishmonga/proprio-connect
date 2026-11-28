import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { USER_ROLES, type UserRole } from '../../../common/constants/index.js';

export class AddMemberDto {
  @ApiProperty({ example: 'manager@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    example: 'manager',
    description: 'Only manager or tenant can be added. Ownership transfer requires a separate endpoint.',
    enum: [USER_ROLES.MANAGER, USER_ROLES.TENANT],
  })
  // BUG-05 fix: do NOT allow adding a member with owner role (would bypass org ownership model)
  @IsEnum([USER_ROLES.MANAGER, USER_ROLES.TENANT])
  role!: UserRole;
}
