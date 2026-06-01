import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BomEntity } from './entities/bom.entity';
import { BomComponentEntity } from './entities/bom-component.entity';
import { CreateBomDto } from './dto/create-bom.dto';

@Injectable()
export class BomService {
  constructor(
    @InjectRepository(BomEntity)
    private readonly bomRepository: Repository<BomEntity>,
    @InjectRepository(BomComponentEntity)
    private readonly componentRepository: Repository<BomComponentEntity>,
  ) {}

  async create(dto: CreateBomDto): Promise<BomEntity> {
    let materialCost = 0;
    for (const comp of dto.components) {
      materialCost += (comp.cost_per_unit || 0) * comp.quantity * (1 + (comp.waste_percentage || 0) / 100);
    }

    const totalCost = materialCost + (dto.labor_cost || 0) + (dto.overhead_cost || 0);

    const bom = this.bomRepository.create({
      tenant_id: dto.tenant_id,
      product_id: dto.product_id,
      name: dto.name,
      version: dto.version || '1.0',
      labor_cost: dto.labor_cost || 0,
      overhead_cost: dto.overhead_cost || 0,
      total_cost: totalCost,
      instructions: dto.instructions || null,
      is_active: dto.is_active !== undefined ? dto.is_active : true,
    });

    const savedBom = await this.bomRepository.save(bom);

    for (const comp of dto.components) {
      const component = this.componentRepository.create({
        tenant_id: dto.tenant_id,
        bom_id: savedBom.id,
        product_id: comp.product_id,
        quantity: comp.quantity,
        unit: comp.unit || 'piece',
        waste_percentage: comp.waste_percentage || 0,
        cost_per_unit: comp.cost_per_unit || 0,
        notes: comp.notes || null,
      });
      await this.componentRepository.save(component);
    }

    return this.findById(savedBom.id);
  }

  async findAll(tenantId: string): Promise<BomEntity[]> {
    return this.bomRepository.find({
      where: { tenant_id: tenantId },
      relations: ['components'],
      order: { name: 'ASC' },
    });
  }

  async findById(id: string, tenantId?: string): Promise<BomEntity> {
    const where: any = { id };
    if (tenantId) where.tenant_id = tenantId;
    const bom = await this.bomRepository.findOne({
      where,
      relations: ['components'],
    });
    if (!bom) {
      throw new NotFoundException('BOM not found');
    }
    return bom;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateBomDto>): Promise<BomEntity> {
    const bom = await this.findById(id, tenantId);
    if (dto.name) bom.name = dto.name;
    if (dto.version) bom.version = dto.version;
    if (dto.labor_cost !== undefined) bom.labor_cost = dto.labor_cost;
    if (dto.overhead_cost !== undefined) bom.overhead_cost = dto.overhead_cost;
    if (dto.instructions !== undefined) bom.instructions = dto.instructions;
    if (dto.is_active !== undefined) bom.is_active = dto.is_active;
    return this.bomRepository.save(bom);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const bom = await this.findById(id, tenantId);
    await this.bomRepository.softRemove(bom);
  }

  async calculateCost(id: string): Promise<number> {
    const bom = await this.findById(id);
    let materialCost = 0;
    for (const comp of bom.components) {
      materialCost += Number(comp.cost_per_unit) * Number(comp.quantity) * (1 + Number(comp.waste_percentage) / 100);
    }
    return materialCost + Number(bom.labor_cost) + Number(bom.overhead_cost);
  }

  async checkMaterialAvailability(bomId: string, quantity: number): Promise<{
    available: boolean;
    missing: Array<{ product_id: string; required: number; available: number }>;
  }> {
    const bom = await this.findById(bomId);
    const missing: Array<{ product_id: string; required: number; available: number }> = [];

    for (const comp of bom.components) {
      const required = Number(comp.quantity) * quantity * (1 + Number(comp.waste_percentage) / 100);
      // In a real implementation, this would check stock levels
      missing.push({
        product_id: comp.product_id,
        required,
        available: 0,
      });
    }

    return {
      available: missing.length === 0,
      missing,
    };
  }
}
