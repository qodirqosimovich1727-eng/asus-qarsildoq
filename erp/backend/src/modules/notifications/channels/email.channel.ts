import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

@Injectable()
export class EmailChannel {
  private readonly logger = new Logger(EmailChannel.name);

  constructor(private readonly configService: ConfigService) {}

  async send(payload: EmailPayload): Promise<boolean> {
    try {
      this.logger.log(
        `Sending email to ${payload.to}: ${payload.subject}`,
      );

      // In production, integrate with nodemailer or AWS SES
      // const transporter = createTransport({
      //   host: this.configService.get('SMTP_HOST'),
      //   port: this.configService.get('SMTP_PORT'),
      //   auth: {
      //     user: this.configService.get('SMTP_USER'),
      //     pass: this.configService.get('SMTP_PASS'),
      //   },
      // });
      //
      // await transporter.sendMail({
      //   from: this.configService.get('SMTP_FROM'),
      //   to: payload.to,
      //   subject: payload.subject,
      //   text: payload.body,
      //   html: payload.html || payload.body,
      // });

      this.logger.debug(`Email sent successfully to ${payload.to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${payload.to}: ${error.message}`);
      return false;
    }
  }
}
