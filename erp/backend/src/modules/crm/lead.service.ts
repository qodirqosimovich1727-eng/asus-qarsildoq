import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeadEntity, LeadStage } from './entities/lead.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { MoveLeadStageDto } from './dto/move-lead-stage.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class LeadService {
  constructor(
    @InjectRepository(LeadEntity)
    private readonly leadRepository: Repository<LeadEntity>,
  ) {}

  async create(dto: CreateLeadDto): Promise<LeadEntity> {
    const lead = this.leadRepository.create(dto);
    return this.leadRepository.save(lead);
  }

  async findAll(
    tenantId: string,
    filter: PaginationDto,
  ): Promise<{ data: LeadEntity[]; total: number }> {
    const qb = this.leadRepository
      .createQueryBuilder('lead')
      .where('lead.tenant_id = :tenantId', { tenantId })
      .orderBy(`lead.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId: string): Promise<LeadEntity> {
    const lead = await this.leadRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
    if (!lead) {
      throw new NotFoundException(`Lead with ID "${id}" not found`);
    }
    return lead;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateLeadDto>): Promise<LeadEntity> {
    const lead = await this.findById(id, tenantId);
    Object.assign(lead, dto);
    return this.leadRepository.save(lead);
  }

  async moveStage(id: string, tenantId: string, dto: MoveLeadStageDto): Promise<LeadEntity> {
    const lead = await this.findById(id, tenantId);
    lead.stage = dto.stage;
    if (dto.stage === LeadStage.LOST && dto.lost_reason) {
      lead.lost_reason = dto.lost_reason;
    }
    return this.leadRepository.save(lead);
  }

  async assign(id: string, tenantId: string, userId: string): Promise<LeadEntity> {
    const lead = await this.findById(id, tenantId);
    lead.assigned_to = userId;
    return this.leadRepository.save(lead);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const lead = await this.findById(id, tenantId);
    await this.leadRepository.softRemove(lead);
  }

  async getPipelineStats(tenantId: string): Promise<Record<string, { count: number; value: number }>> {
    const results = await this.leadRepository
      .createQueryBuilder('lead')
      .select('lead.stage', 'stage')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(lead.expected_value)', 'value')
      .where('lead.tenant_id = :tenantId', { tenantId })
      .groupBy('lead.stage')
      .getRawMany();

    const pipeline: Record<string, { count: number; value: number }> = {};
    for (const row of results) {
      pipeline[row.stage] = {
        count: Number(row.count),
        value: Number(row.value || 0),
      };
    }
    return pipeline;
  }
}
