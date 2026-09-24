import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { MessagesService } from './messages.service.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';

@ApiTags('messages')
@Controller('messages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send a new message' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  async create(
    @Body() createMessageDto: CreateMessageDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.create(createMessageDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all messages' })
  @ApiQuery({
    name: 'conversationId',
    required: false,
    description: 'Filter by conversation ID',
  })
  @ApiResponse({ status: 200, description: 'Returns list of messages' })
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('conversationId') conversationId?: string,
  ) {
    return this.messagesService.findAll(user, conversationId);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get all conversations' })
  @ApiResponse({
    status: 200,
    description: 'Returns list of conversations with latest messages',
  })
  async getConversations(@CurrentUser() user: AuthenticatedUser) {
    return this.messagesService.getConversations(user);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread message count' })
  @ApiResponse({ status: 200, description: 'Returns unread message count' })
  async getUnreadCount(@CurrentUser() user: AuthenticatedUser) {
    const count = await this.messagesService.getUnreadCount(user);
    return { count };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark message as read' })
  @ApiResponse({ status: 200, description: 'Message marked as read' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.markAsRead(id, user);
  }
}
