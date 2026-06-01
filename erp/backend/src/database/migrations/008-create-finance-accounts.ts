import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFinanceAccounts1700000008 implements MigrationInterface {
  name = 'CreateFinanceAccounts1700000008';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE account_type_enum AS ENUM ('cash', 'bank', 'card', 'mobile_money', 'other');
    `);

    await queryRunner.query(`
      CREATE TABLE finance_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        type account_type_enum NOT NULL DEFAULT 'cash',
        currency VARCHAR(3) NOT NULL DEFAULT 'USD',
        balance DECIMAL(12,2) NOT NULL DEFAULT 0,
        initial_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
        account_number VARCHAR(50),
        bank_name VARCHAR(200),
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_default BOOLEAN NOT NULL DEFAULT false,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_accounts_tenant ON finance_accounts (tenant_id, name);`);

    // Transaction categories
    await queryRunner.query(`
      CREATE TYPE transaction_type_enum AS ENUM ('income', 'expense', 'transfer');
    `);

    await queryRunner.query(`
      CREATE TABLE transaction_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        type transaction_type_enum NOT NULL,
        parent_id UUID REFERENCES transaction_categories(id) ON DELETE SET NULL,
        icon VARCHAR(50),
        color VARCHAR(20),
        is_system BOOLEAN NOT NULL DEFAULT false,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_txn_categories_tenant ON transaction_categories (tenant_id, type);`);

    // Transactions
    await queryRunner.query(`
      CREATE TABLE transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        account_id UUID NOT NULL REFERENCES finance_accounts(id) ON DELETE CASCADE,
        category_id UUID REFERENCES transaction_categories(id) ON DELETE SET NULL,
        type transaction_type_enum NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        balance_after DECIMAL(12,2) NOT NULL DEFAULT 0,
        description TEXT,
        reference_type VARCHAR(50),
        reference_id UUID,
        counterparty_name VARCHAR(200),
        transaction_date DATE NOT NULL,
        notes TEXT,
        tags TEXT[] DEFAULT ARRAY[]::text[],
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_txn_account_id ON transactions (account_id);`);
    await queryRunner.query(`CREATE INDEX idx_txn_type ON transactions (tenant_id, type);`);
    await queryRunner.query(`CREATE INDEX idx_txn_date ON transactions (tenant_id, transaction_date);`);
    await queryRunner.query(`CREATE INDEX idx_txn_category ON transactions (category_id);`);

    // Debts
    await queryRunner.query(`
      CREATE TYPE debt_type_enum AS ENUM ('receivable', 'payable');
    `);

    await queryRunner.query(`
      CREATE TYPE debt_status_enum AS ENUM ('pending', 'partially_paid', 'paid', 'overdue', 'written_off');
    `);

    await queryRunner.query(`
      CREATE TABLE debts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        type debt_type_enum NOT NULL,
        counterparty_id UUID NOT NULL,
        counterparty_type VARCHAR(20) NOT NULL,
        counterparty_name VARCHAR(200) NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        remaining_amount DECIMAL(12,2) NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'USD',
        status debt_status_enum NOT NULL DEFAULT 'pending',
        due_date DATE,
        description TEXT,
        reference_type VARCHAR(50),
        reference_id UUID,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_debts_due_date ON debts (tenant_id, due_date);`);
    await queryRunner.query(`CREATE INDEX idx_debts_status ON debts (tenant_id, status);`);
    await queryRunner.query(`CREATE INDEX idx_debts_counterparty ON debts (tenant_id, counterparty_id);`);

    // Debt payments
    await queryRunner.query(`
      CREATE TABLE debt_payments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
        amount DECIMAL(12,2) NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        account_id UUID NOT NULL REFERENCES finance_accounts(id),
        payment_date DATE NOT NULL,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_debt_payments_debt ON debt_payments (debt_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS debt_payments;`);
    await queryRunner.query(`DROP TABLE IF EXISTS debts;`);
    await queryRunner.query(`DROP TYPE IF EXISTS debt_status_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS debt_type_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS transactions;`);
    await queryRunner.query(`DROP TABLE IF EXISTS transaction_categories;`);
    await queryRunner.query(`DROP TYPE IF EXISTS transaction_type_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS finance_accounts;`);
    await queryRunner.query(`DROP TYPE IF EXISTS account_type_enum;`);
  }
}
