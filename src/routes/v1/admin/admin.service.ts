import { Injectable, NotFoundException } from '@nestjs/common';

import { UserRepository } from '@/database/repositories/users/user.repository';
import { SosAlertRepository } from '@/database/repositories/sos-alert/sos-alert.repository';
import { DangerZoneRepository } from '@/database/repositories/danger-zone/danger-zone.repository';
import { LoggerService } from '@/services/logger/logger.service';
import { AdminDashboardResponseDto } from './dto/admin-dashboard-response.dto';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { PaginatedUsersResponseDto } from './dto/paginated-users-response.dto';
import { SosAlert } from '@/database/models/sos-alert.model';
import { DangerZone } from '@/database/models/danger-zone.model';
import { DangerZoneStatus } from '@/database/models/enums/danger-zone-status.enum';

@Injectable()
export class AdminService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sosAlertRepository: SosAlertRepository,
    private readonly dangerZoneRepository: DangerZoneRepository,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(AdminService.name);
  }

  async getDashboard(): Promise<AdminDashboardResponseDto> {
    const [totalUsers, activeSosAlerts, pendingDangerZones, alertsToday] =
      await Promise.all([
        this.userRepository.countAll(),
        this.sosAlertRepository.findAllActive().then((a) => a.length),
        this.dangerZoneRepository.countPending(),
        this.sosAlertRepository.countTodayAlerts(),
      ]);

    return { totalUsers, activeSosAlerts, pendingDangerZones, alertsToday };
  }

  async getUsers(query: AdminUsersQueryDto): Promise<PaginatedUsersResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { rows, count } = await this.userRepository.findPaginated(
      page,
      limit,
    );

    return {
      data: rows.map((u) => ({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        role: u.role,
        isBlocked: u.isBlocked,
        createdAt: u.createdAt,
      })),
      total: count,
      page,
      limit,
    };
  }

  async blockUser(id: string): Promise<void> {
    const user = await this.userRepository.findOneById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.setBlocked(id, true);
  }

  async unblockUser(id: string): Promise<void> {
    const user = await this.userRepository.findOneById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.setBlocked(id, false);
  }

  getAlerts(): Promise<SosAlert[]> {
    return this.sosAlertRepository.findAll();
  }

  getPendingDangerZones(): Promise<DangerZone[]> {
    return this.dangerZoneRepository.findAllPending();
  }

  async approveDangerZone(id: string): Promise<void> {
    const zone = await this.dangerZoneRepository.findOneById(id);
    if (!zone) throw new NotFoundException('Danger zone not found');
    await this.dangerZoneRepository.updateOne(id, {
      status: DangerZoneStatus.APPROVED,
    } as Partial<DangerZone>);
  }

  async rejectDangerZone(id: string): Promise<void> {
    const zone = await this.dangerZoneRepository.findOneById(id);
    if (!zone) throw new NotFoundException('Danger zone not found');
    await this.dangerZoneRepository.updateOne(id, {
      status: DangerZoneStatus.REJECTED,
    } as Partial<DangerZone>);
  }
}
