import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeEntity } from './entities/employee.entity';
import { DepartmentEntity } from './entities/department.entity';
import { AttendanceEntity } from './entities/attendance.entity';
import { PayrollEntity } from './entities/payroll.entity';
import { LeaveRequestEntity } from './entities/leave-request.entity';
import { EmployeeService } from './employee.service';
import { AttendanceService } from './attendance.service';
import { PayrollService } from './payroll.service';
import { LeaveService } from './leave.service';
import { HrController } from './hr.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EmployeeEntity,
      DepartmentEntity,
      AttendanceEntity,
      PayrollEntity,
      LeaveRequestEntity,
    ]),
  ],
  controllers: [HrController],
  providers: [EmployeeService, AttendanceService, PayrollService, LeaveService],
  exports: [EmployeeService, AttendanceService, PayrollService, LeaveService],
})
export class HrModule {}
