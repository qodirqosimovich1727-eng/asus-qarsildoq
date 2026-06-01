import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  NotificationEntity,
  NotificationType,
  NotificationChannel,
} from './entities/notification.entity';
import { NotificationTemplateEntity } from './entities/notification-template.entity';
import { NotificationGateway } from './notification.gateway';
import { EmailChannel } from './channels/email.channel';
import { SmsChannel } from './channels/sms.channel';
import { TelegramChannel } from './channels/telegram.channel';
import { PaginationDto } from '../../common/dto/pagination.dto';

export interface CreateNotificationParams {
  tenant_id: string;
  user_id: string;
  title: string;
  body: string;
  type?: NotificationType;
  channel?: NotificationChannel;
  metadata?: Record<string, any>;
  link?: string;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
    @InjectRepository(NotificationTemplateEntity)
    private readonly templateRepository: Repository<NotificationTemplateEntity>,
    private readonly notificationGateway: NotificationGateway,
    private readonly emailChannel: EmailChannel,
    private readonly smsChannel: SmsChannel,
    private readonly telegramChannel: TelegramChannel,
  ) {}

  async create(params: CreateNotificationParams): Promise<NotificationEntity> {
    const notification = this.notificationRepository.create({
      tenant_id: params.tenant_id,
      user_id: params.user_id,
      title: params.title,
      body: params.body,
      type: params.type || NotificationType.INFO,
      channel: params.channel || NotificationChannel.IN_APP,
      metadata: params.metadata || {},
      link: params.link || null,
    });

    const saved = await this.notificationRepository.save(notification);

    await this.sendViaChannel(saved);

    return saved;
  }

  async findByUser(
    userId: string,
    tenantId: string,
    paginationDto: PaginationDto,
  ): Promise<{ data: NotificationEntity[]; total: number }> {
    const [data, total] = await this.notificationRepository.findAndCount({
      where: { user_id: userId, tenant_id: tenantId },
      skip: paginationDto.skip,
      take: paginationDto.limit,
      order: { created_at: 'DESC' },
    });

    return { data, total };
  }

  async getUnreadCount(userId: string, tenantId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { user_id: userId, tenant_id: tenantId, is_read: false },
    });
  }

  async markRead(id: string, userId: string): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.findOne({
      where: { id, user_id: userId },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    notification.is_read = true;
    notification.read_at = new Date();

    return this.notificationRepository.save(notification);
  }

  async markAllRead(userId: string, tenantId: string): Promise<void> {
    await this.notificationRepository.update(
      { user_id: userId, tenant_id: tenantId, is_read: false },
      { is_read: true, read_at: new Date() },
    );
  }

  private async sendViaChannel(notification: NotificationEntity): Promise<void> {
    try {
      switch (notification.channel) {
        case NotificationChannel.IN_APP:
          this.notificationGateway.sendToUser(
            notification.tenant_id,
            notification.user_id,
            notification,
          );
          break;
        case NotificationChannel.EMAIL:
          await this.emailChannel.send({
            to: notification.metadata?.email || '',
            subject: notification.title,
            body: notification.body,
          });
          break;
        case NotificationChannel.SMS:
          await this.smsChannel.send({
            to: notification.metadata?.phone || '',
            body: notification.body,
          });
          break;
        case NotificationChannel.TELEGRAM:
          await this.telegramChannel.send({
            chatId: notification.metadata?.telegram_chat_id || '',
            body: notification.body,
          });
          break;
      }
    } catch (error) {
      this.logger.error(
        `Failed to send notification via ${notification.channel}: ${error.message}`,
      );
    }
  }
}
