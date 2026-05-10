import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { SentMessageInfo } from 'nodemailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailService: MailerService) {}

  async sendForgotPasswordOtpMail(
    to: string,
    otp: string,
  ): Promise<SentMessageInfo> {
    return await this.mailService.sendMail({
      to,
      subject: 'OTP for your Forgot Password verification',
      text: `Use the following one-time password (OTP) to reset your password: ${otp}`,
    });
  }

  async sendSosAlertEmail(
    to: string,
    contactName: string,
    mapsLink: string,
    address?: string | null,
  ): Promise<SentMessageInfo> {
    const locationText = address ? `Address: ${address}\n` : '';
    return await this.mailService.sendMail({
      to,
      subject: '🚨 EMERGENCY ALERT — Someone Needs Help',
      text: [
        `Dear ${contactName},`,
        '',
        'Someone you know has triggered an emergency SOS alert.',
        '',
        locationText,
        `Live Location: ${mapsLink}`,
        '',
        'Please check on them immediately or contact emergency services.',
        '',
        'This is an automated alert from the Women Safety Alert System.',
      ].join('\n'),
    });
  }
}
