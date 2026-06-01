import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketplaceConnectionEntity } from './entities/marketplace-connection.entity';
import { SyncLogEntity } from './entities/sync-log.entity';
import { WebhookEntity } from './entities/webhook.entity';
import { ApiKeyEntity } from './entities/api-key.entity';
import { UzumService } from './marketplace/uzum.service';
import { WildberriesService } from './marketplace/wildberries.service';
import { OzonService } from './marketplace/ozon.service';
import { ShopifyService } from './marketplace/shopify.service';
import { ClickService } from './payment/click.service';
import { PaymeService } from './payment/payme.service';
import { TelegramBotService } from './telegram/telegram-bot.service';
import { TelegramStoreService } from './telegram/telegram-store.service';
import { IntegrationsController } from './integrations.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MarketplaceConnectionEntity,
      SyncLogEntity,
      WebhookEntity,
      ApiKeyEntity,
    ]),
  ],
  controllers: [IntegrationsController],
  providers: [
    UzumService,
    WildberriesService,
    OzonService,
    ShopifyService,
    ClickService,
    PaymeService,
    TelegramBotService,
    TelegramStoreService,
  ],
  exports: [
    UzumService,
    WildberriesService,
    OzonService,
    ShopifyService,
    ClickService,
    PaymeService,
    TelegramBotService,
    TelegramStoreService,
  ],
})
export class IntegrationsModule {}
