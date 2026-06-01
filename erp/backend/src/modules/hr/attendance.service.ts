import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AttendanceEntity, AttendanceStatus } from './entities/attendance.entity';
import { AttendanceFilterDto } from './dto/attendance-filter.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(AttendanceEntity)
    private readonly attendanceRepository: Repository<AttendanceEntity>,
  ) {}

  async checkIn(tenantId: string, employeeId: string): Promise<AttendanceEntity> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.attendanceRepository.findOne({
      where: { tenant_id: tenantId, employee_id: employeeId, date: today },
    });

    if (existing && existing.check_in) {
      throw new BadRequestException('Already checked in today');
    }

    if (existing) {
      existing.check_in = new Date();
      return this.attendanceRepository.save(existing);
    }

    const attendance = this.attendanceRepository.create({
      tenant_id: tenantId,
      employee_id: employeeId,
      date: today,
      check_in: new Date(),
      status: AttendanceStatus.PRESENT,
    });

    return this.attendanceRepository.save(attendance);
  }

  async checkOut(tenantId: string, employeeId: string): Promise<AttendanceEntity> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await this.attendanceRepository.findOne({
      where: { tenant_id: tenantId, employee_id: employeeId, date: today },
    });

    if (!attendance || !attendance.check_in) {
      throw new BadRequestException('Must check in before checking out');
    }

    if (attendance.check_out) {
      throw new BadRequestException('Already checked out today');
    }

    attendance.check_out = new Date();
    const workedMs = new Date().getTime() - new Date(attendance.check_in).getTime();
    const workedHours = workedMs / (1000 * 60 * 60) - attendance.break_duration_minutes / 60;
    attendance.worked_hours = Math.round(workedHours * 100) / 100;

    if (workedHours > 8) {
      attendance.overtime_hours = Math.round((workedHours - 8) * 100) / 100;
    }

    return this.attendanceRepository.save(attendance);
  }

  async getReport(
    tenantId: string,
    filter: AttendanceFilterDto,
  ): Promise<{ data: AttendanceEntity[]; total: number }> {
    const qb = this.attendanceRepository
      .createQueryBuilder('att')
      .where('att.tenant_id = :tenantId', { tenantId });

    if (filter.employee_id) {
      qb.andWhere('att.employee_id = :employeeId', { employeeId: filter.employee_id });
    }

    if (filter.start_date) {
      qb.andWhere('att.date >= :startDate', { startDate: filter.start_date });
    }

    if (filter.end_date) {
      qb.andWhere('att.date <= :endDate', { endDate: filter.end_date });
    }

    if (filter.status) {
      qb.andWhere('att.status = :status', { status: filter.status });
    }

    qb.orderBy('att.date', 'DESC')
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async getMonthly(
    tenantId: string,
    employeeId: string,
    year: number,
    month: number,
  ): Promise<AttendanceEntity[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    return this.attendanceRepository.find({
      where: { tenant_id: tenantId, employee_id: employeeId },
      order: { date: 'ASC' },
    });
  }

  async calculateOvertime(
    tenantId: string,
    employeeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<number> {
    const result = await this.attendanceRepository
      .createQueryBuilder('att')
      .select('SUM(att.overtime_hours)', 'total')
      .where('att.tenant_id = :tenantId', { tenantId })
      .andWhere('att.employee_id = :employeeId', { employeeId })
      .andWhere('att.date BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getRawOne();

    return Number(result?.total || 0);
  }
}
