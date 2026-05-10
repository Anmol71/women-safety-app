import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { User } from '@/decorators/user.decorator';
import { Roles } from '@/decorators/roles.decorator';
import { UserRole } from '@/database/models/enums/user-role.enum';
import { JwtAuthGuard } from '@/services/authorization/guards/jwt-auth.guard';
import { RolesGuard } from '@/services/authorization/guards/roles.guard';
import { SosAlertResponseDto } from './dto/sos-alert-response.dto';
import { TriggerSosRequestDto } from './dto/trigger-sos-request.dto';
import { SosService } from './sos.service';

@ApiTags('SOS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'sos', version: '1' })
export class SosController {
  constructor(private readonly sosService: SosService) {}

  @ApiOperation({ summary: 'Trigger SOS alert with current location' })
  @ApiCreatedResponse({ type: SosAlertResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post('trigger')
  trigger(
    @User('id') userId: string,
    @Body() body: TriggerSosRequestDto,
  ): Promise<SosAlertResponseDto> {
    return this.sosService.trigger(userId, body) as Promise<SosAlertResponseDto>;
  }

  @ApiOperation({ summary: 'Resolve an active SOS alert' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id/resolve')
  resolve(
    @Param('id') id: string,
    @User('id') userId: string,
  ): Promise<void> {
    return this.sosService.resolve(id, userId);
  }

  @ApiOperation({ summary: "Get current user's alert history" })
  @ApiOkResponse({ type: [SosAlertResponseDto] })
  @Get('my-alerts')
  myAlerts(
    @User('id') userId: string,
  ): Promise<SosAlertResponseDto[]> {
    return this.sosService.findMyAlerts(userId) as Promise<SosAlertResponseDto[]>;
  }

  @ApiOperation({ summary: 'Get all active alerts (admin only)' })
  @ApiOkResponse({ type: [SosAlertResponseDto] })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('active')
  activeAlerts(): Promise<SosAlertResponseDto[]> {
    return this.sosService.findActiveAlerts() as Promise<SosAlertResponseDto[]>;
  }
}
