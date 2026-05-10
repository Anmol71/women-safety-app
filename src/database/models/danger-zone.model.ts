import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { AuditableBaseModel } from './auditable/auditable.base.model';
import { DangerZoneSeverity } from './enums/danger-zone-severity.enum';
import { DangerZoneStatus } from './enums/danger-zone-status.enum';
import { User } from './user.model';

export type DangerZoneCreationAttributes = Pick<
  DangerZone,
  'reportedBy' | 'latitude' | 'longitude' | 'description'
>;

@Table({
  tableName: 'danger_zones',
  underscored: true,
})
export class DangerZone extends AuditableBaseModel<
  DangerZone,
  DangerZoneCreationAttributes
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
  reportedBy: string;

  @BelongsTo(() => User)
  reporter: User;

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
    type: DataType.TEXT,
    allowNull: false,
  })
  description: string;

  @Column({
    type: DataType.ENUM(...Object.values(DangerZoneSeverity)),
    allowNull: false,
    defaultValue: DangerZoneSeverity.MEDIUM,
  })
  severity: DangerZoneSeverity;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  upvotes: number;

  @Column({
    type: DataType.ENUM(...Object.values(DangerZoneStatus)),
    allowNull: false,
    defaultValue: DangerZoneStatus.PENDING,
  })
  status: DangerZoneStatus;
}
