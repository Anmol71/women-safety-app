import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DangerZoneSeverity } from '@/database/models/enums/danger-zone-severity.enum';
import { DangerZoneStatus } from '@/database/models/enums/danger-zone-status.enum';

export class DangerZoneResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  reportedBy: string;

  @ApiProperty()
  latitude: number;

  @ApiProperty()
  longitude: number;

  @ApiPropertyOptional()
  address: string | null;

  @ApiProperty()
  description: string;

  @ApiProperty({ enum: DangerZoneSeverity })
  severity: DangerZoneSeverity;

  @ApiProperty()
  upvotes: number;

  @ApiProperty({ enum: DangerZoneStatus })
  status: DangerZoneStatus;

  @ApiProperty()
  createdAt: Date;
}
