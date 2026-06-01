import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeaveRequestEntity, LeaveStatus, LeaveType } from './entities/leave-request.entity';
import { CreateLeaveRequestDto } from './dto/leave-request.dto';

@Injectable()
export class LeaveService {
  constructor(
    @InjectRepository(LeaveRequestEntity)
    private readonly leaveRepository: Repository<LeaveRequestEntity>,
  ) {}

  async request(dto: CreateLeaveRequestDto): Promise<LeaveRequestEntity> {
    const leave = this.leaveRepository.create({
      ...dto,
      start_date: new Date(dto.start_date),
      end_date: new Date(dto.end_date),
      status: LeaveStatus.PENDING,
    });
    return this.leaveRepository.save(leave);
  }

  async approve(id: string, approvedBy: string): Promise<LeaveRequestEntity> {
    const leave = await this.leaveRepository.findOne({
      where: { id, status: LeaveStatus.PENDING },
    });
    if (!leave) {
      throw new NotFoundException('Pending leave request not found');
    }
    leave.status = LeaveStatus.APPROVED;
    leave.approved_by = approvedBy;
    leave.approved_at = new Date();
    return this.leaveRepository.save(leave);
  }

  async reject(id: string): Promise<LeaveRequestEntity> {
    const leave = await this.leaveRepository.findOne({
      where: { id, status: LeaveStatus.PENDING },
    });
    if (!leave) {
      throw new NotFoundException('Pending leave request not found');
    }
    leave.status = LeaveStatus.REJECTED;
    return this.leaveRepository.save(leave);
  }

  async getBalance(
    tenantId: string,
    employeeId: string,
  ): Promise<Record<string, { total: number; used: number; remaining: number }>> {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31);

    const approved = await this.leaveRepository.find({
      where: {
        tenant_id: tenantId,
        employee_id: employeeId,
        status: LeaveStatus.APPROVED,
      },
    });

    const defaultAllowances: Record<string, number> = {
      [LeaveType.ANNUAL]: 20,
      [LeaveType.SICK]: 10,
      [LeaveType.PERSONAL]: 5,
    };

    const balance: Record<string, { total: number; used: number; remaining: number }> = {};

    for (const [type, total] of Object.entries(defaultAllowances)) {
      const used = approved
        .filter((l) => l.type === type)
        .reduce((sum, l) => sum + Number(l.days_count), 0);

      balance[type] = { total, used, remaining: total - used };
    }

    return balance;
  }
}
