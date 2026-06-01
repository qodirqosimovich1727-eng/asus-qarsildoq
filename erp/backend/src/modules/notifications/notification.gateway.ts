import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { NotificationEntity } from './entities/notification.entity';

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationGateway.name);
  private readonly connectedClients = new Map<string, { userId: string; tenantId: string }>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = this.extractToken(client);
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });

      const userId = payload.sub;
      const tenantId = payload.tenantId;

      this.connectedClients.set(client.id, { userId, tenantId });

      client.join(`tenant:${tenantId}`);
      client.join(`user:${userId}`);

      this.logger.log(`Client connected: ${client.id} (user: ${userId}, tenant: ${tenantId})`);
    } catch (error) {
      this.logger.warn(`Client authentication failed: ${error.message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket): void {
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo) {
      this.logger.log(`Client disconnected: ${client.id} (user: ${clientInfo.userId})`);
      this.connectedClients.delete(client.id);
    }
  }

  @SubscribeMessage('markRead')
  handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { notificationId: string },
  ): void {
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo) {
      this.logger.debug(
        `User ${clientInfo.userId} marked notification ${data.notificationId} as read`,
      );
    }
  }

  sendToUser(tenantId: string, userId: string, notification: NotificationEntity): void {
    this.server.to(`user:${userId}`).emit('notification', {
      id: notification.id,
      title: notification.title,
      body: notification.body,
      type: notification.type,
      link: notification.link,
      created_at: notification.created_at,
    });
  }

  sendToTenant(tenantId: string, notification: Partial<NotificationEntity>): void {
    this.server.to(`tenant:${tenantId}`).emit('broadcast', {
      title: notification.title,
      body: notification.body,
      type: notification.type,
    });
  }

  private extractToken(client: Socket): string | null {
    const authHeader = client.handshake.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    const token = client.handshake.auth?.token;
    if (token) {
      return token;
    }

    return client.handshake.query?.token as string || null;
  }
}
