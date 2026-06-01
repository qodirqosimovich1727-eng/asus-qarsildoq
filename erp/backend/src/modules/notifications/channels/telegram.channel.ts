import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface TelegramPayload {
  chatId: string;
  body: string;
}

@Injectable()
export class TelegramChannel {
  private readonly logger = new Logger(TelegramChannel.name);

  constructor(private readonly configService: ConfigService) {}

  async send(payload: TelegramPayload): Promise<boolean> {
    try {
      this.logger.log(`Sending Telegram message to chat ${payload.chatId}`);

      // In production, use Telegram Bot API
      // const botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
      // const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
      //
      // await fetch(url, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     chat_id: payload.chatId,
      //     text: payload.body,
      //     parse_mode: 'HTML',
      //   }),
      // });

      this.logger.debug(`Telegram message sent to chat ${payload.chatId}`);
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to send Telegram message to ${payload.chatId}: ${error.message}`,
      );
      return false;
    }
  }
}
