import { Injectable } from '@nestjs/common';
import { BaseMarketplaceService } from './base-marketplace.service';

@Injectable()
export class OzonService extends BaseMarketplaceService {
  async syncProducts(connectionId: string): Promise<{ synced: number; errors: number }> {
    // Integration with Ozon marketplace API
    return { synced: 0, errors: 0 };
  }

  async syncOrders(connectionId: string): Promise<{ synced: number; errors: number }> {
    return { synced: 0, errors: 0 };
  }

  async syncStock(connectionId: string): Promise<{ synced: number; errors: number }> {
    return { synced: 0, errors: 0 };
  }

  async getConnectionStatus(connectionId: string): Promise<{ connected: boolean; error?: string }> {
    return { connected: false, error: 'Not configured' };
  }
}
