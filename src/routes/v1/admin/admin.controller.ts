import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '@/decorators/roles.decorator';
import { UserRole } from '@/database/models/enums/user-role.enum';
import { JwtAuthGuard } from '@/services/authorization/guards/jwt-auth.guard';
import { RolesGuard } from '@/services/authorization/guards/roles.guard';
import { AdminDashboardResponseDto } from './dto/admin-dashboard-response.dto';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { PaginatedUsersResponseDto } from './dto/paginated-users-response.dto';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: 'admin', version: '1' })
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiOkResponse({ type: AdminDashboardResponseDto })
  @Get('dashboard')
  getDashboard(): Promise<AdminDashboardResponseDto> {
    return this.adminService.getDashboard();
  }

  @ApiOperation({ summary: 'Get paginated user list' })
  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  @Get('users')
  getUsers(
    @Query() query: AdminUsersQueryDto,
  ): Promise<PaginatedUsersResponseDto> {
    return this.adminService.getUsers(query);
  }

  @ApiOperation({ summary: 'Block a user' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('users/:id/block')
  blockUser(@Param('id') id: string): Promise<void> {
    return this.adminService.blockUser(id);
  }

  @ApiOperation({ summary: 'Unblock a user' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('users/:id/unblock')
  unblockUser(@Param('id') id: string): Promise<void> {
    return this.adminService.unblockUser(id);
  }

  @ApiOperation({ summary: 'Get all SOS alerts' })
  @ApiOkResponse()
  @Get('alerts')
  getAlerts() {
    return this.adminService.getAlerts();
  }

  @ApiOperation({ summary: 'Get pending danger zones' })
  @ApiOkResponse()
  @Get('danger-zones/pending')
  getPendingDangerZones() {
    return this.adminService.getPendingDangerZones();
  }

  @ApiOperation({ summary: 'Approve a danger zone' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('danger-zones/:id/approve')
  approveDangerZone(@Param('id') id: string): Promise<void> {
    return this.adminService.approveDangerZone(id);
  }

  @ApiOperation({ summary: 'Reject a danger zone' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('danger-zones/:id/reject')
  rejectDangerZone(@Param('id') id: string): Promise<void> {
    return this.adminService.rejectDangerZone(id);
  }
}
