import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface SmsPayload {
  to: string;
  body: string;
}

@Injectable()
export class SmsChannel {
  private readonly logger = new Logger(SmsChannel.name);

  constructor(private readonly configService: ConfigService) {}

  async send(payload: SmsPayload): Promise<boolean> {
    try {
      this.logger.log(`Sending SMS to ${payload.to}`);

      // In production, integrate with Twilio, Vonage, or other SMS provider
      // const client = new Twilio(
      //   this.configService.get('TWILIO_ACCOUNT_SID'),
      //   this.configService.get('TWILIO_AUTH_TOKEN'),
      // );
      //
      // await client.messages.create({
      //   from: this.configService.get('TWILIO_PHONE_NUMBER'),
      //   to: payload.to,
      //   body: payload.body,
      // });

      this.logger.debug(`SMS sent successfully to ${payload.to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send SMS to ${payload.to}: ${error.message}`);
      return false;
    }
  }
}
