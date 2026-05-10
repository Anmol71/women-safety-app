import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TrustedContactResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  phone: string;

  @ApiPropertyOptional()
  email: string | null;

  @ApiPropertyOptional()
  relationship: string | null;

  @ApiProperty()
  createdAt: Date;
}
