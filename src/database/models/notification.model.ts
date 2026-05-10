import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { AuditableBaseModel } from './auditable/auditable.base.model';
import { User } from './user.model';

export type NotificationCreationAttributes = Pick<
  Notification,
  'userId' | 'type' | 'message'
>;

@Table({
  tableName: 'notifications',
  underscored: true,
})
export class Notification extends AuditableBaseModel<
  Notification,
  NotificationCreationAttributes
> {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
  })
  id: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @BelongsTo(() => User)
  user: User;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  type: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  message: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isRead: boolean;
}
