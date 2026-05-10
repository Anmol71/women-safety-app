import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class TriggerSosRequestDto {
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
}
