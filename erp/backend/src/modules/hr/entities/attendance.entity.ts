import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  HALF_DAY = 'half_day',
  HOLIDAY = 'holiday',
  SICK_LEAVE = 'sick_leave',
  VACATION = 'vacation',
}

@Entity('attendance')
@Index(['tenant_id', 'employee_id', 'date'], { unique: true })
export class AttendanceEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'employee_id' })
  employee_id: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  check_in: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  check_out: Date | null;

  @Column({ type: 'int', default: 0 })
  break_duration_minutes: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  worked_hours: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  overtime_hours: number;

  @Column({ type: 'enum', enum: AttendanceStatus, default: AttendanceStatus.PRESENT })
  status: AttendanceStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'jsonb', nullable: true })
  location: { latitude?: number; longitude?: number; address?: string } | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  device_info: string | null;
}
