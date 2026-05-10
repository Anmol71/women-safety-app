import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DangerZoneRepository } from '@/database/repositories/danger-zone/danger-zone.repository';
import { DangerZone } from '@/database/models/danger-zone.model';
import { DangerZoneStatus } from '@/database/models/enums/danger-zone-status.enum';
import { DangerZoneSeverity } from '@/database/models/enums/danger-zone-severity.enum';
import { SafetyGateway } from '@/gateways/safety/safety.gateway';
import { LoggerService } from '@/services/logger/logger.service';
import { CreateDangerZoneRequestDto } from './dto/create-danger-zone-request.dto';

@Injectable()
export class DangerZonesService {
  constructor(
    private readonly dangerZoneRepository: DangerZoneRepository,
    private readonly safetyGateway: SafetyGateway,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(DangerZonesService.name);
  }

  findApproved(): Promise<DangerZone[]> {
    return this.dangerZoneRepository.findAllApproved();
  }

  async create(
    reportedBy: string,
    dto: CreateDangerZoneRequestDto,
  ): Promise<DangerZone> {
    return this.dangerZoneRepository.create({
      reportedBy,
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address ?? null,
      description: dto.description,
      severity: dto.severity ?? DangerZoneSeverity.MEDIUM,
    } as Parameters<typeof this.dangerZoneRepository.create>[0]);
  }

  async approve(id: string): Promise<void> {
    const zone = await this.dangerZoneRepository.findOneById(id);

    if (!zone) {
      throw new NotFoundException('Danger zone not found');
    }

    await this.dangerZoneRepository.updateOne(id, {
      status: DangerZoneStatus.APPROVED,
    } as Partial<DangerZone>);

    const updated = await this.dangerZoneRepository.findOneById(id);
    if (updated) {
      this.safetyGateway.emitDangerZoneApproved(updated);
    }
  }

  async reject(id: string): Promise<void> {
    const zone = await this.dangerZoneRepository.findOneById(id);

    if (!zone) {
      throw new NotFoundException('Danger zone not found');
    }

    await this.dangerZoneRepository.updateOne(id, {
      status: DangerZoneStatus.REJECTED,
    } as Partial<DangerZone>);
  }

  async upvote(id: string): Promise<void> {
    const zone = await this.dangerZoneRepository.findOneById(id);

    if (!zone) {
      throw new NotFoundException('Danger zone not found');
    }

    if (zone.status !== DangerZoneStatus.APPROVED) {
      throw new NotFoundException('Danger zone not found');
    }

    await this.dangerZoneRepository.incrementUpvotes(id);
  }

  async remove(id: string): Promise<void> {
    const zone = await this.dangerZoneRepository.findOneById(id);

    if (!zone) {
      throw new NotFoundException('Danger zone not found');
    }

    await this.dangerZoneRepository.delete({ where: { id } });
  }
}
