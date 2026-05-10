import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { ModelCtor } from 'sequelize-typescript';

import { User } from '../../models/user.model';
import { BaseRepository } from '../base.repository';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(@InjectModel(User) model: ModelCtor<User>) {
    super(model);
  }

  findOneByEmail(
    email: string,
    transaction?: Transaction,
  ): Promise<User | null> {
    return this.model.findOne({
      where: { email },
      transaction,
    });
  }

  async changePassword(
    id: string,
    newPasswordHash: string,
    transaction?: Transaction,
  ): Promise<boolean> {
    const updateResult = await this.model.update(
      { passwordHash: newPasswordHash },
      { where: { id }, transaction },
    );
    return updateResult[0] > 0;
  }

  async countAll(transaction?: Transaction): Promise<number> {
    return this.model.count({ transaction });
  }

  async findPaginated(
    page: number,
    limit: number,
    transaction?: Transaction,
  ): Promise<{ rows: User[]; count: number }> {
    const offset = (page - 1) * limit;
    return this.model.findAndCountAll({
      offset,
      limit,
      order: [['created_at', 'DESC']],
      transaction,
    });
  }

  async setBlocked(
    id: string,
    isBlocked: boolean,
    transaction?: Transaction,
  ): Promise<boolean> {
    const [affected] = await this.model.update(
      { isBlocked },
      { where: { id }, transaction },
    );
    return affected > 0;
  }
}
