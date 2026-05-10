import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { DangerZoneSeverity } from '@/database/models/enums/danger-zone-severity.enum';

export class CreateDangerZoneRequestDto {
  @ApiProperty({ example: 28.6139 })
  @IsLatitude()
  latitude: number;

  @ApiProperty({ example: 77.209 })
  @IsLongitude()
  longitude: number;

  @ApiPropertyOptional({ example: 'Connaught Place, New Delhi' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  address?: string;

  @ApiProperty({ example: 'Poorly lit street with limited visibility at night' })
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  description: string;

  @ApiPropertyOptional({ enum: DangerZoneSeverity, default: DangerZoneSeverity.MEDIUM })
  @IsEnum(DangerZoneSeverity)
  @IsOptional()
  severity?: DangerZoneSeverity;
}
