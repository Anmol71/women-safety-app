import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { ModelCtor } from 'sequelize-typescript';

import { Notification } from '../../models/notification.model';
import { BaseRepository } from '../base.repository';

@Injectable()
export class NotificationRepository extends BaseRepository<Notification> {
  constructor(@InjectModel(Notification) model: ModelCtor<Notification>) {
    super(model);
  }

  findAllByUserId(
    userId: string,
    transaction?: Transaction,
  ): Promise<Notification[]> {
    return this.model.findAll({
      where: { userId },
      order: [['created_at', 'DESC']],
      transaction,
    });
  }

  async markAsRead(
    id: string,
    userId: string,
    transaction?: Transaction,
  ): Promise<boolean> {
    const [affectedCount] = await this.model.update(
      { isRead: true },
      { where: { id, userId }, transaction },
    );
    return affectedCount > 0;
  }
}
