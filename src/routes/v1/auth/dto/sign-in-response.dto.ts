import { ApiProperty } from '@nestjs/swagger';

export class SignInUserDto {
  @ApiProperty() email: string;
  @ApiProperty() firstName: string;
  @ApiProperty() lastName: string;
  @ApiProperty({ nullable: true }) phone: string | null;
  @ApiProperty() role: string;
  @ApiProperty({ nullable: true }) profilePhoto: string | null;
  @ApiProperty() isVerified: boolean;
}

export class SignInResponseDto {
  @ApiProperty({
    type: String,
    example: 'xxxx.xxxx.xxxx',
  })
  accessToken: string;

  @ApiProperty({
    type: String,
    example: 'xxxx.xxxx.xxxx',
  })
  refreshToken: string;

  @ApiProperty({ type: SignInUserDto })
  user: SignInUserDto;
}
