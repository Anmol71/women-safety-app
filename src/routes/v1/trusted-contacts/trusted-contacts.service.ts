import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { TrustedContactRepository } from '@/database/repositories/trusted-contact/trusted-contact.repository';
import { LoggerService } from '@/services/logger/logger.service';
import { CreateTrustedContactRequestDto } from './dto/create-trusted-contact-request.dto';
import { UpdateTrustedContactRequestDto } from './dto/update-trusted-contact-request.dto';
import { TrustedContact } from '@/database/models/trusted-contact.model';

const MAX_CONTACTS = 5;

@Injectable()
export class TrustedContactsService {
  constructor(
    private readonly trustedContactRepository: TrustedContactRepository,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(TrustedContactsService.name);
  }

  async findAll(userId: string): Promise<TrustedContact[]> {
    return this.trustedContactRepository.findAllByUserId(userId);
  }

  async create(
    userId: string,
    dto: CreateTrustedContactRequestDto,
  ): Promise<TrustedContact> {
    const count = await this.trustedContactRepository.countByUserId(userId);

    if (count >= MAX_CONTACTS) {
      throw new BadRequestException(
        `You can have at most ${MAX_CONTACTS} trusted contacts`,
      );
    }

    return this.trustedContactRepository.create({
      userId,
      name: dto.name,
      phone: dto.phone,
      email: dto.email ?? null,
      relationship: dto.relationship ?? null,
    } as Parameters<typeof this.trustedContactRepository.create>[0]);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateTrustedContactRequestDto,
  ): Promise<void> {
    const contact = await this.trustedContactRepository.findOneById(id);

    if (!contact) {
      throw new NotFoundException('Trusted contact not found');
    }

    if (contact.userId !== userId) {
      throw new ForbiddenException();
    }

    await this.trustedContactRepository.updateOne(id, dto as Partial<TrustedContact>);
  }

  async remove(id: string, userId: string): Promise<void> {
    const contact = await this.trustedContactRepository.findOneById(id);

    if (!contact) {
      throw new NotFoundException('Trusted contact not found');
    }

    if (contact.userId !== userId) {
      throw new ForbiddenException();
    }

    await this.trustedContactRepository.delete({ where: { id } });
  }
}
