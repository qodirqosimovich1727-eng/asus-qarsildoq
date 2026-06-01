import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MarketplaceConnectionEntity, MarketplacePlatform } from './entities/marketplace-connection.entity';
import { SyncLogEntity } from './entities/sync-log.entity';
import { WebhookEntity } from './entities/webhook.entity';
import { ApiKeyEntity } from './entities/api-key.entity';
import { UzumService } from './marketplace/uzum.service';
import { WildberriesService } from './marketplace/wildberries.service';
import { OzonService } from './marketplace/ozon.service';
import { ShopifyService } from './marketplace/shopify.service';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@ApiTags('Integrations')
@ApiBearerAuth()
@Controller('integrations')
export class IntegrationsController {
  constructor(
    @InjectRepository(MarketplaceConnectionEntity)
    private readonly connectionRepository: Repository<MarketplaceConnectionEntity>,
    @InjectRepository(SyncLogEntity)
    private readonly syncLogRepository: Repository<SyncLogEntity>,
    @InjectRepository(WebhookEntity)
    private readonly webhookRepository: Repository<WebhookEntity>,
    @InjectRepository(ApiKeyEntity)
    private readonly apiKeyRepository: Repository<ApiKeyEntity>,
    private readonly uzumService: UzumService,
    private readonly wildberriesService: WildberriesService,
    private readonly ozonService: OzonService,
    private readonly shopifyService: ShopifyService,
  ) {}

  // Connections
  @Get('connections')
  @ApiOperation({ summary: 'Get all marketplace connections' })
  async getConnections(@CurrentTenant() tenantId: string) {
    return this.connectionRepository.find({
      where: { tenant_id: tenantId },
    });
  }

  @Post('connections')
  @ApiOperation({ summary: 'Create a marketplace connection' })
  async createConnection(
    @Body() body: { platform: MarketplacePlatform; credentials: Record<string, any>; settings?: Record<string, any> },
    @CurrentTenant() tenantId: string,
  ) {
    const connection = this.connectionRepository.create({
      tenant_id: tenantId,
      platform: body.platform,
      credentials: body.credentials,
      settings: body.settings || null,
    });
    return this.connectionRepository.save(connection);
  }

  @Delete('connections/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a marketplace connection' })
  async deleteConnection(@Param('id', ParseUUIDPipe) id: string) {
    await this.connectionRepository.softRemove(
      await this.connectionRepository.findOneOrFail({ where: { id } }),
    );
  }

  @Post('sync/:connectionId')
  @ApiOperation({ summary: 'Trigger sync for a connection' })
  async triggerSync(@Param('connectionId', ParseUUIDPipe) connectionId: string) {
    const connection = await this.connectionRepository.findOne({
      where: { id: connectionId },
    });

    if (!connection) {
      return { error: 'Connection not found' };
    }

    const service = this.getServiceForPlatform(connection.platform);
    if (!service) {
      return { error: 'Unknown platform' };
    }

    const result = await service.syncProducts(connectionId);
    connection.last_sync_at = new Date();
    await this.connectionRepository.save(connection);

    return result;
  }

  // Sync Logs
  @Get('sync-logs')
  @ApiOperation({ summary: 'Get sync logs' })
  async getSyncLogs(@CurrentTenant() tenantId: string) {
    return this.syncLogRepository.find({
      where: { tenant_id: tenantId },
      order: { started_at: 'DESC' },
      take: 50,
    });
  }

  // Webhooks
  @Get('webhooks')
  @ApiOperation({ summary: 'Get all webhooks' })
  async getWebhooks(@CurrentTenant() tenantId: string) {
    return this.webhookRepository.find({
      where: { tenant_id: tenantId },
    });
  }

  @Post('webhooks')
  @ApiOperation({ summary: 'Create a webhook' })
  async createWebhook(
    @Body() body: { url: string; events: string[]; secret?: string },
    @CurrentTenant() tenantId: string,
  ) {
    const webhook = this.webhookRepository.create({
      tenant_id: tenantId,
      url: body.url,
      events: body.events,
      secret: body.secret || null,
    });
    return this.webhookRepository.save(webhook);
  }

  @Delete('webhooks/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a webhook' })
  async deleteWebhook(@Param('id', ParseUUIDPipe) id: string) {
    await this.webhookRepository.softRemove(
      await this.webhookRepository.findOneOrFail({ where: { id } }),
    );
  }

  // API Keys
  @Get('api-keys')
  @ApiOperation({ summary: 'Get all API keys' })
  async getApiKeys(@CurrentTenant() tenantId: string) {
    return this.apiKeyRepository.find({
      where: { tenant_id: tenantId },
    });
  }

  @Post('api-keys')
  @ApiOperation({ summary: 'Create an API key' })
  async createApiKey(
    @Body() body: { name: string; permissions?: Record<string, boolean>; expires_at?: string },
    @CurrentTenant() tenantId: string,
  ) {
    const key = require('crypto').randomBytes(32).toString('hex');
    const keyHash = require('crypto').createHash('sha256').update(key).digest('hex');

    const apiKey = this.apiKeyRepository.create({
      tenant_id: tenantId,
      name: body.name,
      key_hash: keyHash,
      permissions: body.permissions || null,
      expires_at: body.expires_at ? new Date(body.expires_at) : null,
    });

    const saved = await this.apiKeyRepository.save(apiKey);
    return { ...saved, key };
  }

  @Delete('api-keys/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke an API key' })
  async revokeApiKey(@Param('id', ParseUUIDPipe) id: string) {
    await this.apiKeyRepository.update(id, { is_active: false });
  }

  private getServiceForPlatform(platform: MarketplacePlatform) {
    switch (platform) {
      case MarketplacePlatform.UZUM:
        return this.uzumService;
      case MarketplacePlatform.WILDBERRIES:
        return this.wildberriesService;
      case MarketplacePlatform.OZON:
        return this.ozonService;
      case MarketplacePlatform.SHOPIFY:
        return this.shopifyService;
      default:
        return null;
    }
  }
}
