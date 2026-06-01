import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EmployeeService } from './employee.service';
import { AttendanceService } from './attendance.service';
import { PayrollService } from './payroll.service';
import { LeaveService } from './leave.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { AttendanceFilterDto } from './dto/attendance-filter.dto';
import { CalculatePayrollDto } from './dto/calculate-payroll.dto';
import { CreateLeaveRequestDto } from './dto/leave-request.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { createPaginatedResponse } from '../../common/dto/api-response.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('HR')
@ApiBearerAuth()
@Controller('hr')
export class HrController {
  constructor(
    private readonly employeeService: EmployeeService,
    private readonly attendanceService: AttendanceService,
    private readonly payrollService: PayrollService,
    private readonly leaveService: LeaveService,
  ) {}

  // Employee endpoints
  @Post('employees')
  @ApiOperation({ summary: 'Create an employee' })
  async createEmployee(
    @Body() dto: CreateEmployeeDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.employeeService.create(dto);
  }

  @Get('employees')
  @ApiOperation({ summary: 'Get all employees' })
  async findAllEmployees(
    @Query() filter: PaginationDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.employeeService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Get('employees/:id')
  @ApiOperation({ summary: 'Get employee by ID' })
  async findEmployeeById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.employeeService.findById(id, tenantId);
  }

  @Put('employees/:id')
  @ApiOperation({ summary: 'Update employee' })
  async updateEmployee(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateEmployeeDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.employeeService.update(id, tenantId, dto);
  }

  @Delete('employees/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete employee' })
  async deleteEmployee(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.employeeService.delete(id, tenantId);
  }

  // Department endpoints
  @Get('departments')
  @ApiOperation({ summary: 'Get all departments' })
  async findAllDepartments(@CurrentTenant() tenantId: string) {
    return this.employeeService.getDepartments(tenantId);
  }

  @Post('departments')
  @ApiOperation({ summary: 'Create a department' })
  async createDepartment(
    @Body() data: any,
    @CurrentTenant() tenantId: string,
  ) {
    return this.employeeService.createDepartment(tenantId, data);
  }

  // Attendance endpoints
  @Post('attendance/check-in')
  @ApiOperation({ summary: 'Check in' })
  async checkIn(
    @Body() body: { employee_id: string },
    @CurrentTenant() tenantId: string,
  ) {
    return this.attendanceService.checkIn(tenantId, body.employee_id);
  }

  @Post('attendance/check-out')
  @ApiOperation({ summary: 'Check out' })
  async checkOut(
    @Body() body: { employee_id: string },
    @CurrentTenant() tenantId: string,
  ) {
    return this.attendanceService.checkOut(tenantId, body.employee_id);
  }

  @Get('attendance/report')
  @ApiOperation({ summary: 'Get attendance report' })
  async getAttendanceReport(
    @Query() filter: AttendanceFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.attendanceService.getReport(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  // Payroll endpoints
  @Post('payroll/calculate')
  @ApiOperation({ summary: 'Calculate payroll for period' })
  async calculatePayroll(
    @Body() dto: CalculatePayrollDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.payrollService.calculate(dto);
  }

  @Post('payroll/:id/approve')
  @ApiOperation({ summary: 'Approve payroll' })
  async approvePayroll(@Param('id', ParseUUIDPipe) id: string) {
    return this.payrollService.approve(id);
  }

  @Post('payroll/:id/pay')
  @ApiOperation({ summary: 'Mark payroll as paid' })
  async markPaid(@Param('id', ParseUUIDPipe) id: string) {
    return this.payrollService.markPaid(id);
  }

  // Leave endpoints
  @Post('leave/request')
  @ApiOperation({ summary: 'Submit leave request' })
  async requestLeave(
    @Body() dto: CreateLeaveRequestDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.leaveService.request(dto);
  }

  @Put('leave/:id/approve')
  @ApiOperation({ summary: 'Approve leave request' })
  async approveLeave(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
  ) {
    return this.leaveService.approve(id, user.id);
  }

  @Put('leave/:id/reject')
  @ApiOperation({ summary: 'Reject leave request' })
  async rejectLeave(@Param('id', ParseUUIDPipe) id: string) {
    return this.leaveService.reject(id);
  }

  @Get('leave/balance/:employeeId')
  @ApiOperation({ summary: 'Get leave balance' })
  async getLeaveBalance(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.leaveService.getBalance(tenantId, employeeId);
  }
}
