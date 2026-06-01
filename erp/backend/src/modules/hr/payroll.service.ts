import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollEntity, PayrollStatus } from './entities/payroll.entity';
import { EmployeeEntity, EmployeeStatus } from './entities/employee.entity';
import { CalculatePayrollDto } from './dto/calculate-payroll.dto';
import { AttendanceService } from './attendance.service';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(PayrollEntity)
    private readonly payrollRepository: Repository<PayrollEntity>,
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepository: Repository<EmployeeEntity>,
    private readonly attendanceService: AttendanceService,
  ) {}

  async calculate(dto: CalculatePayrollDto): Promise<PayrollEntity[]> {
    const startDate = new Date(dto.period_start);
    const endDate = new Date(dto.period_end);

    let employees: EmployeeEntity[];
    if (dto.employee_ids && dto.employee_ids.length > 0) {
      employees = await this.employeeRepository.findByIds(dto.employee_ids);
    } else {
      employees = await this.employeeRepository.find({
        where: { tenant_id: dto.tenant_id, status: EmployeeStatus.ACTIVE },
      });
    }

    const payrolls: PayrollEntity[] = [];

    for (const employee of employees) {
      const overtime = await this.attendanceService.calculateOvertime(
        dto.tenant_id,
        employee.id,
        startDate,
        endDate,
      );

      const baseSalary = Number(employee.salary);
      const overtimePay = overtime * (baseSalary / 160) * 1.5;
      const bonuses = 0;
      const deductions = 0;
      const tax = (baseSalary + overtimePay + bonuses - deductions) * 0.12;
      const netPay = baseSalary + overtimePay + bonuses - deductions - tax;

      const payroll = this.payrollRepository.create({
        tenant_id: dto.tenant_id,
        employee_id: employee.id,
        period_start: startDate,
        period_end: endDate,
        base_salary: baseSalary,
        overtime_pay: overtimePay,
        bonuses,
        deductions,
        tax,
        net_pay: netPay,
        currency: employee.salary_currency,
        status: PayrollStatus.CALCULATED,
        breakdown: {
          overtime_hours: overtime,
          hourly_rate: baseSalary / 160,
          tax_rate: 0.12,
        },
      });

      payrolls.push(await this.payrollRepository.save(payroll));
    }

    return payrolls;
  }

  async approve(id: string): Promise<PayrollEntity> {
    const payroll = await this.payrollRepository.findOne({ where: { id } });
    if (!payroll) {
      throw new NotFoundException('Payroll not found');
    }
    if (payroll.status !== PayrollStatus.CALCULATED) {
      throw new BadRequestException('Payroll must be in calculated status to approve');
    }
    payroll.status = PayrollStatus.APPROVED;
    return this.payrollRepository.save(payroll);
  }

  async markPaid(id: string): Promise<PayrollEntity> {
    const payroll = await this.payrollRepository.findOne({ where: { id } });
    if (!payroll) {
      throw new NotFoundException('Payroll not found');
    }
    if (payroll.status !== PayrollStatus.APPROVED) {
      throw new BadRequestException('Payroll must be approved before marking as paid');
    }
    payroll.status = PayrollStatus.PAID;
    payroll.paid_at = new Date();
    return this.payrollRepository.save(payroll);
  }

  async generatePayslip(id: string): Promise<Record<string, any>> {
    const payroll = await this.payrollRepository.findOne({
      where: { id },
      relations: ['employee'],
    });
    if (!payroll) {
      throw new NotFoundException('Payroll not found');
    }

    return {
      employee_name: payroll.employee?.first_name + ' ' + payroll.employee?.last_name,
      period: `${payroll.period_start} - ${payroll.period_end}`,
      base_salary: payroll.base_salary,
      overtime_pay: payroll.overtime_pay,
      bonuses: payroll.bonuses,
      deductions: payroll.deductions,
      tax: payroll.tax,
      net_pay: payroll.net_pay,
      breakdown: payroll.breakdown,
    };
  }
}
