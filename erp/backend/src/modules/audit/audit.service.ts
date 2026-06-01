import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AuditLogEntity,
  AuditAction,
  AuditChange,
} from './entities/audit-log.entity';
import { AuditFilterDto } from './dto/audit-filter.dto';

export interface CreateAuditLogParams {
  tenant_id: string;
  user_id?: string;
  action: AuditAction;
  entity_type: string;
  entity_id?: string;
  changes?: AuditChange[];
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditRepository: Repository<AuditLogEntity>,
  ) {}

  async log(params: CreateAuditLogParams): Promise<AuditLogEntity> {
    const auditLog = this.auditRepository.create({
      tenant_id: params.tenant_id,
      user_id: params.user_id || null,
      action: params.action,
      entity_type: params.entity_type,
      entity_id: params.entity_id || null,
      changes: params.changes || [],
      ip_address: params.ip_address || null,
      user_agent: params.user_agent || null,
      metadata: params.metadata || {},
    });

    this.logger.debug(
      `Audit: ${params.action} on ${params.entity_type}/${params.entity_id} by user ${params.user_id}`,
    );

    return this.auditRepository.save(auditLog);
  }

  async findAll(
    tenantId: string,
    filterDto: AuditFilterDto,
  ): Promise<{ data: AuditLogEntity[]; total: number }> {
    const queryBuilder = this.auditRepository
      .createQueryBuilder('audit')
      .where('audit.tenant_id = :tenantId', { tenantId });

    if (filterDto.user_id) {
      queryBuilder.andWhere('audit.user_id = :userId', { userId: filterDto.user_id });
    }

    if (filterDto.action) {
      queryBuilder.andWhere('audit.action = :action', { action: filterDto.action });
    }

    if (filterDto.entity_type) {
      queryBuilder.andWhere('audit.entity_type = :entityType', {
        entityType: filterDto.entity_type,
      });
    }

    if (filterDto.entity_id) {
      queryBuilder.andWhere('audit.entity_id = :entityId', {
        entityId: filterDto.entity_id,
      });
    }

    if (filterDto.from) {
      queryBuilder.andWhere('audit.created_at >= :from', { from: filterDto.from });
    }

    if (filterDto.to) {
      queryBuilder.andWhere('audit.created_at <= :to', { to: filterDto.to });
    }

    queryBuilder
      .orderBy('audit.created_at', 'DESC')
      .skip(filterDto.skip)
      .take(filterDto.limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findByEntity(
    tenantId: string,
    entityType: string,
    entityId: string,
  ): Promise<AuditLogEntity[]> {
    return this.auditRepository.find({
      where: {
        tenant_id: tenantId,
        entity_type: entityType,
        entity_id: entityId,
      },
      order: { created_at: 'DESC' },
    });
  }
}
