import { ApiProperty } from '@nestjs/swagger';

export class AdminDashboardResponseDto {
  @ApiProperty()
  totalUsers: number;

  @ApiProperty()
  activeSosAlerts: number;

  @ApiProperty()
  pendingDangerZones: number;

  @ApiProperty()
  alertsToday: number;
}
