import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { SosAlertRepository } from '@/database/repositories/sos-alert/sos-alert.repository';
import { TrustedContactRepository } from '@/database/repositories/trusted-contact/trusted-contact.repository';
import { NotificationRepository } from '@/database/repositories/notification/notification.repository';
import { UserRepository } from '@/database/repositories/users/user.repository';
import { SosStatus } from '@/database/models/enums/sos-status.enum';
import { SosAlert } from '@/database/models/sos-alert.model';
import { SafetyGateway } from '@/gateways/safety/safety.gateway';
import { TwilioService } from '@/services/twilio/twilio.service';
import { EmailService } from '@/services/email/email.service';
import { LoggerService } from '@/services/logger/logger.service';
import { TriggerSosRequestDto } from './dto/trigger-sos-request.dto';

@Injectable()
export class SosService {
  constructor(
    private readonly sosAlertRepository: SosAlertRepository,
    private readonly trustedContactRepository: TrustedContactRepository,
    private readonly notificationRepository: NotificationRepository,
    private readonly userRepository: UserRepository,
    private readonly safetyGateway: SafetyGateway,
    private readonly twilioService: TwilioService,
    private readonly emailService: EmailService,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(SosService.name);
  }

  async trigger(userId: string, dto: TriggerSosRequestDto): Promise<SosAlert> {
    const alert = await this.sosAlertRepository.create({
      userId,
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address ?? null,
    } as Parameters<typeof this.sosAlertRepository.create>[0]);

    this.safetyGateway.emitSosTriggered(alert);

    const mapsLink = `https://www.google.com/maps?q=${dto.latitude},${dto.longitude}`;
    const contacts =
      await this.trustedContactRepository.findAllByUserId(userId);

    for (const contact of contacts) {
      const smsMessage = `EMERGENCY ALERT: Someone you know needs help! Location: ${mapsLink}`;
      await this.twilioService.sendSms(contact.phone, smsMessage).catch((err) =>
        this.loggerService.error('SMS failed', err, { contactId: contact.id }),
      );

      if (contact.email) {
        await this.emailService
          .sendSosAlertEmail(contact.email, contact.name, mapsLink, dto.address)
          .catch((err) =>
            this.loggerService.error('Email failed', err, {
              contactId: contact.id,
            }),
          );
      }
    }

    await this.notificationRepository.create({
      userId,
      type: 'SOS_TRIGGERED',
      message: 'Your SOS alert has been triggered. Help is on the way.',
    } as Parameters<typeof this.notificationRepository.create>[0]);

    this.safetyGateway.emitNotification(userId, {
      type: 'SOS_TRIGGERED',
      message: 'Your SOS alert has been triggered.',
    });

    return alert;
  }

  async resolve(id: string, userId: string): Promise<void> {
    const alert = await this.sosAlertRepository.findOneById(id);

    if (!alert) {
      throw new NotFoundException('SOS alert not found');
    }

    if (alert.userId !== userId) {
      throw new ForbiddenException();
    }

    await this.sosAlertRepository.updateOne(id, {
      status: SosStatus.RESOLVED,
    } as Partial<SosAlert>);

    const resolved = await this.sosAlertRepository.findOneById(id);
    if (resolved) {
      this.safetyGateway.emitSosResolved(resolved);
    }
  }

  findMyAlerts(userId: string): Promise<SosAlert[]> {
    return this.sosAlertRepository.findAllByUserId(userId);
  }

  findActiveAlerts(): Promise<SosAlert[]> {
    return this.sosAlertRepository.findAllActive();
  }
}
