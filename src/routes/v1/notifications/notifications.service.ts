import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationRepository } from '@/database/repositories/notification/notification.repository';
import { Notification } from '@/database/models/notification.model';
import { LoggerService } from '@/services/logger/logger.service';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(NotificationsService.name);
  }

  findAll(userId: string): Promise<Notification[]> {
    return this.notificationRepository.findAllByUserId(userId);
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    const updated = await this.notificationRepository.markAsRead(id, userId);

    if (!updated) {
      throw new NotFoundException('Notification not found');
    }
  }
}
