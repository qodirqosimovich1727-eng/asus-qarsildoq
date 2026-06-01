import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { DepartmentEntity } from './department.entity';

export enum EmploymentType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  INTERN = 'intern',
}

export enum EmployeeStatus {
  ACTIVE = 'active',
  ON_LEAVE = 'on_leave',
  TERMINATED = 'terminated',
}

@Entity('employees')
@Index(['tenant_id', 'employee_code'], { unique: true })
@Index(['tenant_id', 'department_id'])
@Index(['tenant_id', 'user_id'])
export class EmployeeEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'user_id', nullable: true })
  user_id: string | null;

  @Column({ type: 'varchar', length: 50 })
  employee_code: string;

  @Column({ type: 'varchar', length: 100 })
  first_name: string;

  @Column({ type: 'varchar', length: 100 })
  last_name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'uuid', name: 'department_id', nullable: true })
  department_id: string | null;

  @ManyToOne(() => DepartmentEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'department_id' })
  department: DepartmentEntity | null;

  @Column({ type: 'uuid', name: 'position_id', nullable: true })
  position_id: string | null;

  @Column({ type: 'date' })
  hire_date: Date;

  @Column({ type: 'date', nullable: true })
  termination_date: Date | null;

  @Column({ type: 'enum', enum: EmploymentType, default: EmploymentType.FULL_TIME })
  employment_type: EmploymentType;

  @Column({ type: 'enum', enum: EmployeeStatus, default: EmployeeStatus.ACTIVE })
  status: EmployeeStatus;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  salary: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  salary_currency: string;

  @Column({ type: 'jsonb', nullable: true })
  bank_details: {
    bank_name?: string;
    account_number?: string;
    routing_number?: string;
  } | null;

  @Column({ type: 'jsonb', nullable: true })
  emergency_contact: {
    name?: string;
    phone?: string;
    relationship?: string;
  } | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  documents: Array<{ name: string; url: string; type: string }>;

  @Column({ type: 'jsonb', nullable: true })
  schedule: {
    workdays?: number[];
    hours?: { start: string; end: string };
  } | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  get full_name(): string {
    return `${this.first_name} ${this.last_name}`;
  }
}
