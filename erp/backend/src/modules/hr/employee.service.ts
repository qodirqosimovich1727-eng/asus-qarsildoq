import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeEntity, EmployeeStatus } from './entities/employee.entity';
import { DepartmentEntity } from './entities/department.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepository: Repository<EmployeeEntity>,
    @InjectRepository(DepartmentEntity)
    private readonly departmentRepository: Repository<DepartmentEntity>,
  ) {}

  async create(dto: CreateEmployeeDto): Promise<EmployeeEntity> {
    const code = await this.generateEmployeeCode(dto.tenant_id);
    const employee = this.employeeRepository.create({
      ...dto,
      employee_code: code,
      hire_date: new Date(dto.hire_date),
      status: EmployeeStatus.ACTIVE,
    });
    return this.employeeRepository.save(employee);
  }

  async findAll(
    tenantId: string,
    filter: PaginationDto,
  ): Promise<{ data: EmployeeEntity[]; total: number }> {
    const qb = this.employeeRepository
      .createQueryBuilder('emp')
      .leftJoinAndSelect('emp.department', 'department')
      .where('emp.tenant_id = :tenantId', { tenantId })
      .orderBy(`emp.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId: string): Promise<EmployeeEntity> {
    const employee = await this.employeeRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['department'],
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID "${id}" not found`);
    }
    return employee;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateEmployeeDto>): Promise<EmployeeEntity> {
    const employee = await this.findById(id, tenantId);
    Object.assign(employee, dto);
    return this.employeeRepository.save(employee);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const employee = await this.findById(id, tenantId);
    await this.employeeRepository.softRemove(employee);
  }

  async getByDepartment(tenantId: string, departmentId: string): Promise<EmployeeEntity[]> {
    return this.employeeRepository.find({
      where: { tenant_id: tenantId, department_id: departmentId, status: EmployeeStatus.ACTIVE },
    });
  }

  async getActive(tenantId: string): Promise<EmployeeEntity[]> {
    return this.employeeRepository.find({
      where: { tenant_id: tenantId, status: EmployeeStatus.ACTIVE },
    });
  }

  async getDepartments(tenantId: string): Promise<DepartmentEntity[]> {
    return this.departmentRepository.find({
      where: { tenant_id: tenantId },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }

  async createDepartment(
    tenantId: string,
    data: Partial<DepartmentEntity>,
  ): Promise<DepartmentEntity> {
    const dept = this.departmentRepository.create({ ...data, tenant_id: tenantId });
    return this.departmentRepository.save(dept);
  }

  private async generateEmployeeCode(tenantId: string): Promise<string> {
    const count = await this.employeeRepository.count({ where: { tenant_id: tenantId } });
    return `EMP-${(count + 1).toString().padStart(5, '0')}`;
  }
}
