import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { User } from '@/decorators/user.decorator';
import { JwtAuthGuard } from '@/services/authorization/guards/jwt-auth.guard';
import { NotificationResponseDto } from './dto/notification-response.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'notifications', version: '1' })
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @ApiOperation({ summary: "Get user's notifications" })
  @ApiOkResponse({ type: [NotificationResponseDto] })
  @Get()
  findAll(
    @User('id') userId: string,
  ): Promise<NotificationResponseDto[]> {
    return this.notificationsService.findAll(userId) as Promise<NotificationResponseDto[]>;
  }

  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id/read')
  markAsRead(
    @Param('id') id: string,
    @User('id') userId: string,
  ): Promise<void> {
    return this.notificationsService.markAsRead(id, userId);
  }
}
