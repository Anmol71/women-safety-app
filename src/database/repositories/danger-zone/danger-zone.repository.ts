import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { ModelCtor } from 'sequelize-typescript';

import { DangerZone } from '../../models/danger-zone.model';
import { DangerZoneStatus } from '../../models/enums/danger-zone-status.enum';
import { BaseRepository } from '../base.repository';

@Injectable()
export class DangerZoneRepository extends BaseRepository<DangerZone> {
  constructor(@InjectModel(DangerZone) model: ModelCtor<DangerZone>) {
    super(model);
  }

  findAllApproved(transaction?: Transaction): Promise<DangerZone[]> {
    return this.model.findAll({
      where: { status: DangerZoneStatus.APPROVED },
      order: [['created_at', 'DESC']],
      transaction,
    });
  }

  findAllPending(transaction?: Transaction): Promise<DangerZone[]> {
    return this.model.findAll({
      where: { status: DangerZoneStatus.PENDING },
      order: [['created_at', 'DESC']],
      transaction,
    });
  }

  countPending(transaction?: Transaction): Promise<number> {
    return this.model.count({
      where: { status: DangerZoneStatus.PENDING },
      transaction,
    });
  }

  async incrementUpvotes(
    id: string,
    transaction?: Transaction,
  ): Promise<void> {
    await this.model.increment('upvotes', {
      where: { id },
      transaction,
    });
  }
}
