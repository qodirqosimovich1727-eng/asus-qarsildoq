export abstract class BaseMarketplaceService {
  abstract syncProducts(connectionId: string): Promise<{ synced: number; errors: number }>;
  abstract syncOrders(connectionId: string): Promise<{ synced: number; errors: number }>;
  abstract syncStock(connectionId: string): Promise<{ synced: number; errors: number }>;
  abstract getConnectionStatus(connectionId: string): Promise<{ connected: boolean; error?: string }>;
}
