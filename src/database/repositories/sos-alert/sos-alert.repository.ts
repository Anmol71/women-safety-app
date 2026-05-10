import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { ModelCtor } from 'sequelize-typescript';

import { SosAlert } from '../../models/sos-alert.model';
import { SosStatus } from '../../models/enums/sos-status.enum';
import { BaseRepository } from '../base.repository';

@Injectable()
export class SosAlertRepository extends BaseRepository<SosAlert> {
  constructor(@InjectModel(SosAlert) model: ModelCtor<SosAlert>) {
    super(model);
  }

  findAllByUserId(
    userId: string,
    transaction?: Transaction,
  ): Promise<SosAlert[]> {
    return this.model.findAll({
      where: { userId },
      order: [['created_at', 'DESC']],
      transaction,
    });
  }

  findAllActive(transaction?: Transaction): Promise<SosAlert[]> {
    return this.model.findAll({
      where: { status: SosStatus.ACTIVE },
      order: [['created_at', 'DESC']],
      transaction,
    });
  }

  countTodayAlerts(transaction?: Transaction): Promise<number> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return this.model.count({
      where: {
        createdAt: {
          [Op.gte]: startOfDay,
        },
      },
      transaction,
    });
  }
}
