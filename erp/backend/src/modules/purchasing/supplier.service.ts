import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupplierEntity } from './entities/supplier.entity';
import { CreateSupplierDto } from './dto/create-supplier.dto';

@Injectable()
export class SupplierService {
  constructor(
    @InjectRepository(SupplierEntity)
    private readonly supplierRepository: Repository<SupplierEntity>,
  ) {}

  async create(dto: CreateSupplierDto): Promise<SupplierEntity> {
    const existing = await this.supplierRepository.findOne({
      where: { code: dto.code, tenant_id: dto.tenant_id },
    });
    if (existing) {
      throw new ConflictException('Supplier with this code already exists');
    }

    const supplier = this.supplierRepository.create(dto);
    return this.supplierRepository.save(supplier);
  }

  async findAll(tenantId: string): Promise<SupplierEntity[]> {
    return this.supplierRepository.find({
      where: { tenant_id: tenantId },
      order: { name: 'ASC' },
    });
  }

  async findById(id: string, tenantId: string): Promise<SupplierEntity> {
    const supplier = await this.supplierRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID "${id}" not found`);
    }
    return supplier;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateSupplierDto>): Promise<SupplierEntity> {
    const supplier = await this.findById(id, tenantId);
    Object.assign(supplier, dto);
    return this.supplierRepository.save(supplier);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const supplier = await this.findById(id, tenantId);
    await this.supplierRepository.softRemove(supplier);
  }

  async getDebtSummary(tenantId: string): Promise<{
    total_debt: number;
    suppliers_with_debt: number;
  }> {
    const result = await this.supplierRepository
      .createQueryBuilder('supplier')
      .select('SUM(supplier.outstanding_debt)', 'total_debt')
      .addSelect('COUNT(CASE WHEN supplier.outstanding_debt > 0 THEN 1 END)', 'suppliers_with_debt')
      .where('supplier.tenant_id = :tenantId', { tenantId })
      .getRawOne();

    return {
      total_debt: Number(result?.total_debt || 0),
      suppliers_with_debt: Number(result?.suppliers_with_debt || 0),
    };
  }

  async getTopSuppliers(tenantId: string, limit = 10): Promise<SupplierEntity[]> {
    return this.supplierRepository.find({
      where: { tenant_id: tenantId, is_active: true },
      order: { total_amount: 'DESC' },
      take: limit,
    });
  }
}
