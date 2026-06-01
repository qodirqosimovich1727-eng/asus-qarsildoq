import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateHr1700000010 implements MigrationInterface {
  name = 'CreateHr1700000010';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Departments
    await queryRunner.query(`
      CREATE TABLE departments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        code VARCHAR(50) NOT NULL,
        description TEXT,
        manager_id UUID,
        parent_id UUID REFERENCES departments(id) ON DELETE SET NULL,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_departments_tenant_code ON departments (tenant_id, code) WHERE deleted_at IS NULL;`);

    // Employees
    await queryRunner.query(`
      CREATE TYPE employment_type_enum AS ENUM ('full_time', 'part_time', 'contract', 'intern', 'temporary');
    `);

    await queryRunner.query(`
      CREATE TABLE employees (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        employee_number VARCHAR(50) NOT NULL,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        date_of_birth DATE,
        gender VARCHAR(10),
        address JSONB,
        department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
        position VARCHAR(200) NOT NULL,
        employment_type employment_type_enum NOT NULL DEFAULT 'full_time',
        hire_date DATE NOT NULL,
        termination_date DATE,
        base_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
        currency VARCHAR(3) NOT NULL DEFAULT 'USD',
        bank_account VARCHAR(50),
        tax_id VARCHAR(50),
        emergency_contact JSONB,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_employees_number ON employees (tenant_id, employee_number) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_employees_department ON employees (department_id);`);
    await queryRunner.query(`CREATE INDEX idx_employees_tenant ON employees (tenant_id);`);

    // Attendance records
    await queryRunner.query(`
      CREATE TYPE attendance_status_enum AS ENUM ('present', 'absent', 'late', 'half_day', 'on_leave', 'holiday');
    `);

    await queryRunner.query(`
      CREATE TABLE attendance_records (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        status attendance_status_enum NOT NULL DEFAULT 'present',
        check_in TIMESTAMP WITH TIME ZONE,
        check_out TIMESTAMP WITH TIME ZONE,
        work_hours DECIMAL(4,2),
        overtime_hours DECIMAL(4,2),
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_attendance_unique ON attendance_records (tenant_id, employee_id, date) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_attendance_employee ON attendance_records (employee_id);`);
    await queryRunner.query(`CREATE INDEX idx_attendance_date ON attendance_records (tenant_id, date);`);

    // Payroll records
    await queryRunner.query(`
      CREATE TYPE payroll_status_enum AS ENUM ('draft', 'calculated', 'approved', 'paid', 'cancelled');
    `);

    await queryRunner.query(`
      CREATE TABLE payroll_records (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
        period_start DATE NOT NULL,
        period_end DATE NOT NULL,
        base_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
        overtime_pay DECIMAL(12,2) NOT NULL DEFAULT 0,
        bonuses DECIMAL(12,2) NOT NULL DEFAULT 0,
        deductions DECIMAL(12,2) NOT NULL DEFAULT 0,
        tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        net_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
        status payroll_status_enum NOT NULL DEFAULT 'draft',
        paid_at TIMESTAMP WITH TIME ZONE,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_payroll_employee ON payroll_records (employee_id);`);
    await queryRunner.query(`CREATE INDEX idx_payroll_period ON payroll_records (tenant_id, period_start);`);
    await queryRunner.query(`CREATE INDEX idx_payroll_status ON payroll_records (tenant_id, status);`);

    // Leave requests
    await queryRunner.query(`
      CREATE TYPE leave_type_enum AS ENUM ('annual', 'sick', 'personal', 'maternity', 'paternity', 'unpaid');
    `);

    await queryRunner.query(`
      CREATE TABLE leave_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
        type leave_type_enum NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        days_count INTEGER NOT NULL DEFAULT 1,
        reason TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        approved_by UUID,
        approved_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_leave_employee ON leave_requests (employee_id);`);
    await queryRunner.query(`CREATE INDEX idx_leave_status ON leave_requests (tenant_id, status);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS leave_requests;`);
    await queryRunner.query(`DROP TYPE IF EXISTS leave_type_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS payroll_records;`);
    await queryRunner.query(`DROP TYPE IF EXISTS payroll_status_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS attendance_records;`);
    await queryRunner.query(`DROP TYPE IF EXISTS attendance_status_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS employees;`);
    await queryRunner.query(`DROP TYPE IF EXISTS employment_type_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS departments;`);
  }
}
