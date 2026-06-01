import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { RequestWithUser } from '../interfaces/request-with-user.interface';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    const tenantId = request.tenantId;

    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required');
    }

    if (!user) {
      return true;
    }

    if (user.tenantId !== tenantId) {
      throw new ForbiddenException(
        'User does not belong to the requested tenant',
      );
    }

    return true;
  }
}
