import { BaseEntity } from './base.entity';
import { BeforeInsert, BeforeUpdate } from 'typeorm';

export abstract class TenantBaseEntity extends BaseEntity {
  @BeforeInsert()
  validateTenantOnInsert(): void {
    if (!this.tenant_id) {
      throw new Error('tenant_id is required for tenant-scoped entities');
    }
  }

  @BeforeUpdate()
  validateTenantOnUpdate(): void {
    if (!this.tenant_id) {
      throw new Error('tenant_id is required for tenant-scoped entities');
    }
  }
}
