import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { AuditableBaseModel } from './auditable/auditable.base.model';
import { SosStatus } from './enums/sos-status.enum';
import { User } from './user.model';

export type SosAlertCreationAttributes = Pick<
  SosAlert,
  'userId' | 'latitude' | 'longitude'
>;

@Table({
  tableName: 'sos_alerts',
  underscored: true,
})
export class SosAlert extends AuditableBaseModel<
  SosAlert,
  SosAlertCreationAttributes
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
    type: DataType.DECIMAL(10, 8),
    allowNull: false,
  })
  latitude: number;

  @Column({
    type: DataType.DECIMAL(11, 8),
    allowNull: false,
  })
  longitude: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  address: string | null;

  @Column({
    type: DataType.ENUM(...Object.values(SosStatus)),
    allowNull: false,
    defaultValue: SosStatus.ACTIVE,
  })
  status: SosStatus;
}
