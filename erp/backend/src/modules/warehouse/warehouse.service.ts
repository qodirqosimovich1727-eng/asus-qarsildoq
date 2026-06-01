import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WarehouseEntity } from './entities/warehouse.entity';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';

@Injectable()
export class WarehouseService {
  constructor(
    @InjectRepository(WarehouseEntity)
    private readonly warehouseRepository: Repository<WarehouseEntity>,
  ) {}

  async create(dto: CreateWarehouseDto): Promise<WarehouseEntity> {
    const existing = await this.warehouseRepository.findOne({
      where: { code: dto.code, tenant_id: dto.tenant_id },
    });
    if (existing) {
      throw new ConflictException('Warehouse with this code already exists');
    }

    const warehouse = this.warehouseRepository.create(dto);
    return this.warehouseRepository.save(warehouse);
  }

  async findAll(tenantId: string): Promise<WarehouseEntity[]> {
    return this.warehouseRepository.find({
      where: { tenant_id: tenantId },
      order: { name: 'ASC' },
    });
  }

  async findById(id: string, tenantId: string): Promise<WarehouseEntity> {
    const warehouse = await this.warehouseRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID "${id}" not found`);
    }
    return warehouse;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateWarehouseDto>): Promise<WarehouseEntity> {
    const warehouse = await this.findById(id, tenantId);
    Object.assign(warehouse, dto);
    return this.warehouseRepository.save(warehouse);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const warehouse = await this.findById(id, tenantId);
    await this.warehouseRepository.softRemove(warehouse);
  }
}
