import { Request } from 'express';

export interface UserPayload {
  id: string;
  email: string;
  tenantId: string;
  role: string;
  permissions?: string[];
}

export interface RequestWithUser extends Request {
  user: UserPayload;
  tenantId: string;
}
