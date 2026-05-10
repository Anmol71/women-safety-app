import {
  Body,
  Controller,
  Delete,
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
import { CreateDangerZoneRequestDto } from './dto/create-danger-zone-request.dto';
import { DangerZoneResponseDto } from './dto/danger-zone-response.dto';
import { DangerZonesService } from './danger-zones.service';

@ApiTags('Danger Zones')
@Controller({ path: 'danger-zones', version: '1' })
export class DangerZonesController {
  constructor(private readonly dangerZonesService: DangerZonesService) {}

  @ApiOperation({ summary: 'List all approved danger zones (public)' })
  @ApiOkResponse({ type: [DangerZoneResponseDto] })
  @Get()
  findAll(): Promise<DangerZoneResponseDto[]> {
    return this.dangerZonesService.findApproved() as Promise<
      DangerZoneResponseDto[]
    >;
  }

  @ApiOperation({ summary: 'Report a new danger zone' })
  @ApiCreatedResponse({ type: DangerZoneResponseDto })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @User('id') userId: string,
    @Body() body: CreateDangerZoneRequestDto,
  ): Promise<DangerZoneResponseDto> {
    return this.dangerZonesService.create(
      userId,
      body,
    ) as Promise<DangerZoneResponseDto>;
  }

  @ApiOperation({ summary: 'Approve a danger zone (admin only)' })
  @ApiNoContentResponse()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id/approve')
  approve(@Param('id') id: string): Promise<void> {
    return this.dangerZonesService.approve(id);
  }

  @ApiOperation({ summary: 'Reject a danger zone (admin only)' })
  @ApiNoContentResponse()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id/reject')
  reject(@Param('id') id: string): Promise<void> {
    return this.dangerZonesService.reject(id);
  }

  @ApiOperation({ summary: 'Upvote a danger zone' })
  @ApiNoContentResponse()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id/upvote')
  upvote(@Param('id') id: string): Promise<void> {
    return this.dangerZonesService.upvote(id);
  }

  @ApiOperation({ summary: 'Delete a danger zone (admin only)' })
  @ApiNoContentResponse()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.dangerZonesService.remove(id);
  }
}
