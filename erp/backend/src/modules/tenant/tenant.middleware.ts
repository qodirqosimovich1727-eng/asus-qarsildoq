import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenantService: TenantService) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const tenantId = this.extractTenantId(req);

    if (tenantId) {
      const tenant = await this.tenantService.findById(tenantId).catch(() => null);

      if (!tenant) {
        throw new BadRequestException('Invalid tenant');
      }

      if (tenant.status === 'suspended') {
        throw new BadRequestException('Tenant is suspended');
      }

      (req as any).tenantId = tenant.id;
      (req as any).tenant = tenant;
    }

    next();
  }

  private extractTenantId(req: Request): string | null {
    const headerTenantId = req.headers['x-tenant-id'] as string;
    if (headerTenantId) {
      return headerTenantId;
    }

    const host = req.headers.host;
    if (host) {
      const subdomain = host.split('.')[0];
      if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
        return subdomain;
      }
    }

    return null;
  }
}
