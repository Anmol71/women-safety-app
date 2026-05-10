import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { ModelCtor } from 'sequelize-typescript';

import { TrustedContact } from '../../models/trusted-contact.model';
import { BaseRepository } from '../base.repository';

@Injectable()
export class TrustedContactRepository extends BaseRepository<TrustedContact> {
  constructor(
    @InjectModel(TrustedContact) model: ModelCtor<TrustedContact>,
  ) {
    super(model);
  }

  countByUserId(userId: string, transaction?: Transaction): Promise<number> {
    return this.model.count({ where: { userId }, transaction });
  }

  findAllByUserId(
    userId: string,
    transaction?: Transaction,
  ): Promise<TrustedContact[]> {
    return this.model.findAll({ where: { userId }, transaction });
  }
}
