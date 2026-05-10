import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SosStatus } from '@/database/models/enums/sos-status.enum';

export class SosAlertResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  latitude: number;

  @ApiProperty()
  longitude: number;

  @ApiPropertyOptional()
  address: string | null;

  @ApiProperty({ enum: SosStatus })
  status: SosStatus;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
