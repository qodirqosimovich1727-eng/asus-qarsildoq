import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ProductionOrderEntity,
  ProductionOrderStatus,
} from './entities/production-order.entity';
import { ProductionStageEntity, StageStatus } from './entities/production-stage.entity';
import { BomEntity } from './entities/bom.entity';
import { CreateProductionOrderDto } from './dto/create-production-order.dto';
import { UpdateStageDto } from './dto/update-stage.dto';

@Injectable()
export class ProductionService {
  constructor(
    @InjectRepository(ProductionOrderEntity)
    private readonly orderRepository: Repository<ProductionOrderEntity>,
    @InjectRepository(ProductionStageEntity)
    private readonly stageRepository: Repository<ProductionStageEntity>,
    @InjectRepository(BomEntity)
    private readonly bomRepository: Repository<BomEntity>,
  ) {}

  async createOrder(dto: CreateProductionOrderDto): Promise<ProductionOrderEntity> {
    const bom = await this.bomRepository.findOne({
      where: { id: dto.bom_id },
      relations: ['components'],
    });

    if (!bom) {
      throw new NotFoundException('BOM not found');
    }

    const orderNumber = await this.generateOrderNumber(dto.tenant_id);
    const estimatedCost = Number(bom.total_cost) * dto.quantity_planned;

    const order = this.orderRepository.create({
      tenant_id: dto.tenant_id,
      order_number: orderNumber,
      bom_id: dto.bom_id,
      product_id: dto.product_id,
      quantity_planned: dto.quantity_planned,
      quantity_produced: 0,
      status: ProductionOrderStatus.PLANNED,
      priority: dto.priority,
      planned_start_date: dto.planned_start_date ? new Date(dto.planned_start_date) : null,
      planned_end_date: dto.planned_end_date ? new Date(dto.planned_end_date) : null,
      warehouse_id: dto.warehouse_id || null,
      estimated_cost: estimatedCost,
      notes: dto.notes || null,
      assigned_to: dto.assigned_to || null,
    });

    return this.orderRepository.save(order);
  }

  async findAll(tenantId: string): Promise<ProductionOrderEntity[]> {
    return this.orderRepository.find({
      where: { tenant_id: tenantId },
      relations: ['bom', 'stages'],
      order: { created_at: 'DESC' },
    });
  }

  async findById(id: string, tenantId?: string): Promise<ProductionOrderEntity> {
    const where: any = { id };
    if (tenantId) where.tenant_id = tenantId;
    const order = await this.orderRepository.findOne({
      where,
      relations: ['bom', 'stages'],
    });
    if (!order) {
      throw new NotFoundException('Production order not found');
    }
    return order;
  }

  async startProduction(id: string): Promise<ProductionOrderEntity> {
    const order = await this.findById(id);
    if (order.status !== ProductionOrderStatus.PLANNED && order.status !== ProductionOrderStatus.MATERIALS_RESERVED) {
      throw new BadRequestException('Order cannot be started in its current state');
    }

    order.status = ProductionOrderStatus.IN_PROGRESS;
    order.actual_start_date = new Date();
    return this.orderRepository.save(order);
  }

  async completeStage(
    orderId: string,
    stageId: string,
    dto: UpdateStageDto,
  ): Promise<ProductionStageEntity> {
    const stage = await this.stageRepository.findOne({
      where: { id: stageId, production_order_id: orderId },
    });

    if (!stage) {
      throw new NotFoundException('Stage not found');
    }

    stage.status = StageStatus.COMPLETED;
    stage.completed_at = new Date();
    if (stage.started_at) {
      stage.actual_duration_minutes = Math.round(
        (new Date().getTime() - new Date(stage.started_at).getTime()) / 60000,
      );
    }
    if (dto.notes) stage.notes = dto.notes;
    if (dto.quality_notes) stage.quality_notes = dto.quality_notes;
    if (dto.worker_id) stage.worker_id = dto.worker_id;

    return this.stageRepository.save(stage);
  }

  async completeProduction(id: string, quantityProduced: number): Promise<ProductionOrderEntity> {
    const order = await this.findById(id);
    if (order.status !== ProductionOrderStatus.IN_PROGRESS && order.status !== ProductionOrderStatus.QUALITY_CHECK) {
      throw new BadRequestException('Order is not in progress');
    }

    order.status = ProductionOrderStatus.COMPLETED;
    order.quantity_produced = quantityProduced;
    order.actual_end_date = new Date();

    return this.orderRepository.save(order);
  }

  async calculateActualCost(id: string): Promise<{ estimated: number; actual: number; variance: number }> {
    const order = await this.findById(id);
    return {
      estimated: Number(order.estimated_cost),
      actual: Number(order.actual_cost),
      variance: Number(order.actual_cost) - Number(order.estimated_cost),
    };
  }

  private async generateOrderNumber(tenantId: string): Promise<string> {
    const count = await this.orderRepository.count({ where: { tenant_id: tenantId } });
    return `PRD-${(count + 1).toString().padStart(6, '0')}`;
  }
}
