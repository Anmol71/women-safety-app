import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';

import { User } from '@/decorators/user.decorator';
import { JwtAuthGuard } from '@/services/authorization/guards/jwt-auth.guard';
import { LoggerService } from '@/services/logger/logger.service';

import { ChangePasswordRequestDto } from './dto/change-password-request.dto';
import { MeResponseDto } from './dto/me-response.dto';
import { MeUpdateRequestDto } from './dto/me-update-request';
import { UsersService } from './users.service';

const photoStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `photo-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

const imageFileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
  }
};

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(UsersController.name);
  }

  @ApiOperation({ summary: "Get user's profile" })
  @ApiOkResponse({ type: MeResponseDto })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Get('me')
  async me(@User('id') userId: string): Promise<MeResponseDto> {
    return this.usersService.me(userId);
  }

  @ApiOperation({ summary: "Update user's profile" })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('me')
  async update(
    @User('id') userId: string,
    @Body() body: MeUpdateRequestDto,
  ): Promise<void> {
    await this.usersService.update(userId, body);
  }

  @ApiOperation({ summary: 'Change password' })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiUnprocessableEntityResponse({ description: 'Passwords do not match' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('me/change-password')
  async changePassword(
    @User('id') userId: string,
    @Body() body: ChangePasswordRequestDto,
  ): Promise<void> {
    await this.usersService.changePassword(userId, body);
  }

  @ApiOperation({ summary: 'Upload profile photo' })
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ schema: { properties: { url: { type: 'string' } } } })
  @Post('me/photo')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: photoStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadPhoto(
    @User('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ url: string }> {
    const url = await this.usersService.uploadProfilePhoto(userId, file.filename);
    return { url };
  }

  @ApiOperation({ summary: 'Delete account' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('me')
  async deleteAccount(@User('id') userId: string): Promise<void> {
    await this.usersService.deleteAccount(userId);
  }
}
