import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { AuditService } from './audit.service';
import { AuditAction } from './entities/audit-log.entity';
import { RequestWithUser } from '../../common/interfaces/request-with-user.interface';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const { method, url, ip, body } = request;

    if (!this.isMutationMethod(method)) {
      return next.handle();
    }

    const userAgent = request.get('user-agent') || '';
    const userId = request.user?.id;
    const tenantId = request.tenantId;

    return next.handle().pipe(
      tap((responseData) => {
        if (!tenantId) {
          return;
        }

        const action = this.getActionFromMethod(method);
        const { entityType, entityId } = this.extractEntityInfo(url, responseData);

        this.auditService
          .log({
            tenant_id: tenantId,
            user_id: userId,
            action,
            entity_type: entityType,
            entity_id: entityId,
            changes: this.extractChanges(method, body, responseData),
            ip_address: ip,
            user_agent: userAgent,
            metadata: { url, method },
          })
          .catch((err) => {
            this.logger.error(`Failed to create audit log: ${err.message}`);
          });
      }),
    );
  }

  private isMutationMethod(method: string): boolean {
    return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase());
  }

  private getActionFromMethod(method: string): AuditAction {
    switch (method.toUpperCase()) {
      case 'POST':
        return AuditAction.CREATE;
      case 'PUT':
      case 'PATCH':
        return AuditAction.UPDATE;
      case 'DELETE':
        return AuditAction.DELETE;
      default:
        return AuditAction.UPDATE;
    }
  }

  private extractEntityInfo(
    url: string,
    responseData: any,
  ): { entityType: string; entityId: string | undefined } {
    const parts = url.split('/').filter(Boolean);
    const apiIndex = parts.indexOf('v1');
    const relevantParts = apiIndex >= 0 ? parts.slice(apiIndex + 1) : parts;

    const entityType = relevantParts[0] || 'unknown';
    const entityId = relevantParts[1] || responseData?.id || responseData?.data?.id;

    return { entityType, entityId };
  }

  private extractChanges(
    method: string,
    body: any,
    responseData: any,
  ): { field: string; oldValue: any; newValue: any }[] {
    if (method === 'DELETE') {
      return [{ field: '_deleted', oldValue: false, newValue: true }];
    }

    if (!body || typeof body !== 'object') {
      return [];
    }

    return Object.keys(body).map((field) => ({
      field,
      oldValue: null,
      newValue: body[field],
    }));
  }
}
