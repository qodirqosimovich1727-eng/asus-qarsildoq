import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { CrmTaskEntity, TaskStatus } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(CrmTaskEntity)
    private readonly taskRepository: Repository<CrmTaskEntity>,
  ) {}

  async create(dto: CreateTaskDto): Promise<CrmTaskEntity> {
    const task = this.taskRepository.create(dto);
    return this.taskRepository.save(task);
  }

  async findAll(
    tenantId: string,
    filter: PaginationDto,
  ): Promise<{ data: CrmTaskEntity[]; total: number }> {
    const qb = this.taskRepository
      .createQueryBuilder('task')
      .where('task.tenant_id = :tenantId', { tenantId })
      .orderBy(`task.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId: string): Promise<CrmTaskEntity> {
    const task = await this.taskRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateTaskDto>): Promise<CrmTaskEntity> {
    const task = await this.findById(id, tenantId);
    Object.assign(task, dto);
    return this.taskRepository.save(task);
  }

  async complete(id: string, tenantId: string): Promise<CrmTaskEntity> {
    const task = await this.findById(id, tenantId);
    task.status = TaskStatus.COMPLETED;
    task.completed_at = new Date();
    return this.taskRepository.save(task);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const task = await this.findById(id, tenantId);
    await this.taskRepository.softRemove(task);
  }

  async getUpcoming(tenantId: string, userId: string): Promise<CrmTaskEntity[]> {
    return this.taskRepository.find({
      where: {
        tenant_id: tenantId,
        assigned_to: userId,
        status: TaskStatus.PENDING,
      },
      order: { due_date: 'ASC' },
      take: 20,
    });
  }

  async getOverdue(tenantId: string): Promise<CrmTaskEntity[]> {
    return this.taskRepository.find({
      where: {
        tenant_id: tenantId,
        status: TaskStatus.PENDING,
        due_date: LessThan(new Date()),
      },
      order: { due_date: 'ASC' },
    });
  }
}
