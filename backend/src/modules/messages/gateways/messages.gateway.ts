import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../../../shared/services/logger/logger.service.js';
import { MessagesService } from '../messages.service.js';
import {
  JwtPayload,
  AuthenticatedUser,
} from '../../../common/interfaces/index.js';

interface AuthenticatedSocket extends Socket {
  user?: AuthenticatedUser;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/messages',
})
export class MessagesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private connectedUsers: Map<string, string> = new Map(); // userId -> socketId

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private messagesService: MessagesService,
    private logger: LoggerService,
  ) {
    this.logger.setContext('MessagesGateway');
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth.token ||
        client.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn('Client connected without token, disconnecting');
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });

      client.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };

      this.connectedUsers.set(payload.sub, client.id);

      // Join user-specific room
      client.join(`user:${payload.sub}`);

      this.logger.log(`User connected: ${payload.email}`);
    } catch {
      this.logger.warn('Invalid token, disconnecting client');
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.user) {
      this.connectedUsers.delete(client.user.id);
      this.logger.log(`User disconnected: ${client.user.email}`);
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: { receiverId: string; content: string; attachments?: string[] },
  ) {
    if (!client.user) {
      return { error: 'Unauthorized' };
    }

    try {
      const message = await this.messagesService.create(
        {
          receiverId: data.receiverId,
          content: data.content,
          attachments: data.attachments,
        },
        client.user,
      );

      // Emit to receiver's room
      this.server.to(`user:${data.receiverId}`).emit('newMessage', message);

      // Also emit back to sender for confirmation
      client.emit('messageSent', message);

      return { success: true, message };
    } catch (error) {
      this.logger.error(`Error sending message: ${(error as Error).message}`);
      return { error: 'Failed to send message' };
    }
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string },
  ) {
    if (!client.user) {
      return { error: 'Unauthorized' };
    }

    try {
      await this.messagesService.markAsRead(data.messageId, client.user);
      return { success: true };
    } catch (error) {
      this.logger.error(
        `Error marking message as read: ${(error as Error).message}`,
      );
      return { error: 'Failed to mark as read' };
    }
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { receiverId: string; isTyping: boolean },
  ) {
    if (!client.user) {
      return;
    }

    // Emit typing status to receiver
    this.server.to(`user:${data.receiverId}`).emit('userTyping', {
      userId: client.user.id,
      isTyping: data.isTyping,
    });
  }

  // Method to send notifications from other services
  sendNotification(userId: string, notification: Record<string, unknown>) {
    this.server.to(`user:${userId}`).emit('notification', notification);
  }
}
