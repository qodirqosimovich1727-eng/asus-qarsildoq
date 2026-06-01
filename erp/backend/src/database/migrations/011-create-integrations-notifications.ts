import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIntegrationsNotifications1700000011 implements MigrationInterface {
  name = 'CreateIntegrationsNotifications1700000011';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Marketplace connections
    await queryRunner.query(`
      CREATE TABLE marketplace_connections (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        marketplace VARCHAR(100) NOT NULL,
        name VARCHAR(200) NOT NULL,
        credentials JSONB NOT NULL DEFAULT '{}',
        settings JSONB NOT NULL DEFAULT '{}',
        status VARCHAR(20) NOT NULL DEFAULT 'inactive',
        last_sync_at TIMESTAMP WITH TIME ZONE,
        error_message TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_marketplace_tenant ON marketplace_connections (tenant_id);`);

    // Sync logs
    await queryRunner.query(`
      CREATE TABLE sync_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        connection_id UUID NOT NULL REFERENCES marketplace_connections(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        direction VARCHAR(10) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        items_processed INTEGER NOT NULL DEFAULT 0,
        items_failed INTEGER NOT NULL DEFAULT 0,
        error_details JSONB,
        started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        completed_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_sync_logs_connection ON sync_logs (connection_id);`);

    // Webhooks
    await queryRunner.query(`
      CREATE TABLE webhooks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        url VARCHAR(500) NOT NULL,
        events TEXT[] NOT NULL DEFAULT ARRAY[]::text[],
        secret VARCHAR(255),
        is_active BOOLEAN NOT NULL DEFAULT true,
        last_triggered_at TIMESTAMP WITH TIME ZONE,
        failure_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_webhooks_tenant ON webhooks (tenant_id);`);

    // API keys
    await queryRunner.query(`
      CREATE TABLE api_keys (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        key_hash VARCHAR(255) NOT NULL,
        key_prefix VARCHAR(10) NOT NULL,
        permissions JSONB NOT NULL DEFAULT '[]',
        expires_at TIMESTAMP WITH TIME ZONE,
        last_used_at TIMESTAMP WITH TIME ZONE,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_api_keys_tenant ON api_keys (tenant_id);`);
    await queryRunner.query(`CREATE UNIQUE INDEX idx_api_keys_prefix ON api_keys (key_prefix);`);

    // Notifications
    await queryRunner.query(`
      CREATE TABLE notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(300) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) NOT NULL,
        channel VARCHAR(20) NOT NULL DEFAULT 'in_app',
        data JSONB,
        read_at TIMESTAMP WITH TIME ZONE,
        sent_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_notifications_user ON notifications (tenant_id, user_id);`);
    await queryRunner.query(`CREATE INDEX idx_notifications_created ON notifications (created_at);`);

    // Notification templates
    await queryRunner.query(`
      CREATE TABLE notification_templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        event VARCHAR(100) NOT NULL,
        channel VARCHAR(20) NOT NULL DEFAULT 'in_app',
        subject VARCHAR(300),
        body TEXT NOT NULL,
        variables JSONB NOT NULL DEFAULT '[]',
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_templates_event ON notification_templates (tenant_id, event);`);

    // Audit logs
    await queryRunner.query(`
      CREATE TABLE audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(100) NOT NULL,
        entity_id UUID,
        old_values JSONB,
        new_values JSONB,
        ip_address VARCHAR(45),
        user_agent TEXT,
        metadata JSONB,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_audit_tenant_user ON audit_logs (tenant_id, user_id);`);
    await queryRunner.query(`CREATE INDEX idx_audit_entity ON audit_logs (tenant_id, entity_type, entity_id);`);
    await queryRunner.query(`CREATE INDEX idx_audit_action ON audit_logs (action);`);
    await queryRunner.query(`CREATE INDEX idx_audit_created ON audit_logs (created_at);`);

    // Files
    await queryRunner.query(`
      CREATE TABLE files (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        original_name VARCHAR(500) NOT NULL,
        stored_name VARCHAR(500) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        size INTEGER NOT NULL,
        path VARCHAR(1000) NOT NULL,
        entity_type VARCHAR(100),
        entity_id UUID,
        uploaded_by UUID NOT NULL REFERENCES users(id),
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_files_tenant ON files (tenant_id);`);
    await queryRunner.query(`CREATE INDEX idx_files_entity ON files (entity_type, entity_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS files;`);
    await queryRunner.query(`DROP TABLE IF EXISTS audit_logs;`);
    await queryRunner.query(`DROP TABLE IF EXISTS notification_templates;`);
    await queryRunner.query(`DROP TABLE IF EXISTS notifications;`);
    await queryRunner.query(`DROP TABLE IF EXISTS api_keys;`);
    await queryRunner.query(`DROP TABLE IF EXISTS webhooks;`);
    await queryRunner.query(`DROP TABLE IF EXISTS sync_logs;`);
    await queryRunner.query(`DROP TABLE IF EXISTS marketplace_connections;`);
  }
}
