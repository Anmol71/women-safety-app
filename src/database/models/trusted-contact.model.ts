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

export type TrustedContactCreationAttributes = Pick<
  TrustedContact,
  'userId' | 'name' | 'phone'
>;

@Table({
  tableName: 'trusted_contacts',
  underscored: true,
})
export class TrustedContact extends AuditableBaseModel<
  TrustedContact,
  TrustedContactCreationAttributes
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
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  email: string | null;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  relationship: string | null;
}
