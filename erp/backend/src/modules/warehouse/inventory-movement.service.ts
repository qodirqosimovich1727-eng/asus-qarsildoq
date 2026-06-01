import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  InventoryMovementEntity,
  MovementType,
  MovementStatus,
  MovementReferenceType,
} from './entities/inventory-movement.entity';
import { StockItemEntity } from './entities/stock-item.entity';
import { CreateMovementDto } from './dto/create-movement.dto';
import { TransferStockDto } from './dto/transfer-stock.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';

@Injectable()
export class InventoryMovementService {
  constructor(
    @InjectRepository(InventoryMovementEntity)
    private readonly movementRepository: Repository<InventoryMovementEntity>,
    @InjectRepository(StockItemEntity)
    private readonly stockRepository: Repository<StockItemEntity>,
  ) {}

  async createMovement(dto: CreateMovementDto): Promise<InventoryMovementEntity> {
    const movement = this.movementRepository.create({
      ...dto,
      total_cost: (dto.unit_cost || 0) * dto.quantity,
      status: MovementStatus.PENDING,
    });
    return this.movementRepository.save(movement);
  }

  async confirmMovement(id: string, confirmedBy: string): Promise<InventoryMovementEntity> {
    const movement = await this.movementRepository.findOne({
      where: { id, status: MovementStatus.PENDING },
    });

    if (!movement) {
      throw new NotFoundException('Pending movement not found');
    }

    if (movement.type === MovementType.RECEIPT && movement.to_warehouse_id) {
      await this.addStock(
        movement.tenant_id,
        movement.product_id,
        movement.to_warehouse_id,
        Number(movement.quantity),
        Number(movement.unit_cost),
        movement.batch_number,
        movement.serial_number,
      );
    } else if (movement.type === MovementType.SHIPMENT && movement.from_warehouse_id) {
      await this.deductStock(
        movement.tenant_id,
        movement.product_id,
        movement.from_warehouse_id,
        Number(movement.quantity),
      );
    }

    movement.status = MovementStatus.CONFIRMED;
    movement.confirmed_by = confirmedBy;
    return this.movementRepository.save(movement);
  }

  async transferBetweenWarehouses(dto: TransferStockDto): Promise<InventoryMovementEntity> {
    const sourceStock = await this.stockRepository.findOne({
      where: {
        tenant_id: dto.tenant_id,
        product_id: dto.product_id,
        warehouse_id: dto.from_warehouse_id,
      },
    });

    if (!sourceStock || Number(sourceStock.quantity) - Number(sourceStock.reserved_quantity) < dto.quantity) {
      throw new BadRequestException('Insufficient available stock in source warehouse');
    }

    await this.deductStock(dto.tenant_id, dto.product_id, dto.from_warehouse_id, dto.quantity);
    await this.addStock(dto.tenant_id, dto.product_id, dto.to_warehouse_id, dto.quantity, Number(sourceStock.cost_price), dto.batch_number);

    const movement = this.movementRepository.create({
      tenant_id: dto.tenant_id,
      type: MovementType.TRANSFER,
      product_id: dto.product_id,
      from_warehouse_id: dto.from_warehouse_id,
      to_warehouse_id: dto.to_warehouse_id,
      quantity: dto.quantity,
      unit_cost: Number(sourceStock.cost_price),
      total_cost: Number(sourceStock.cost_price) * dto.quantity,
      reference_type: MovementReferenceType.TRANSFER,
      batch_number: dto.batch_number || null,
      notes: dto.notes || null,
      performed_by: dto.performed_by,
      status: MovementStatus.CONFIRMED,
      confirmed_by: dto.performed_by,
    });

    return this.movementRepository.save(movement);
  }

  async adjustStock(dto: AdjustStockDto): Promise<InventoryMovementEntity> {
    let stock = await this.stockRepository.findOne({
      where: {
        tenant_id: dto.tenant_id,
        product_id: dto.product_id,
        warehouse_id: dto.warehouse_id,
      },
    });

    const oldQuantity = stock ? Number(stock.quantity) : 0;
    const difference = dto.new_quantity - oldQuantity;

    if (!stock) {
      stock = this.stockRepository.create({
        tenant_id: dto.tenant_id,
        product_id: dto.product_id,
        warehouse_id: dto.warehouse_id,
        quantity: dto.new_quantity,
        reserved_quantity: 0,
      });
    } else {
      stock.quantity = dto.new_quantity;
    }
    stock.last_counted_at = new Date();
    await this.stockRepository.save(stock);

    const movement = this.movementRepository.create({
      tenant_id: dto.tenant_id,
      type: MovementType.ADJUSTMENT,
      product_id: dto.product_id,
      from_warehouse_id: difference < 0 ? dto.warehouse_id : null,
      to_warehouse_id: difference > 0 ? dto.warehouse_id : null,
      quantity: Math.abs(difference),
      reference_type: MovementReferenceType.MANUAL,
      reason: dto.reason,
      notes: dto.notes || null,
      performed_by: dto.performed_by,
      status: MovementStatus.CONFIRMED,
      confirmed_by: dto.performed_by,
    });

    return this.movementRepository.save(movement);
  }

  async getMovementHistory(
    tenantId: string,
    productId?: string,
    warehouseId?: string,
    limit = 50,
  ): Promise<InventoryMovementEntity[]> {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .where('movement.tenant_id = :tenantId', { tenantId });

    if (productId) {
      qb.andWhere('movement.product_id = :productId', { productId });
    }

    if (warehouseId) {
      qb.andWhere(
        '(movement.from_warehouse_id = :warehouseId OR movement.to_warehouse_id = :warehouseId)',
        { warehouseId },
      );
    }

    return qb.orderBy('movement.created_at', 'DESC').take(limit).getMany();
  }

  private async addStock(
    tenantId: string,
    productId: string,
    warehouseId: string,
    quantity: number,
    costPrice = 0,
    batchNumber?: string,
    serialNumber?: string,
  ): Promise<void> {
    let stock = await this.stockRepository.findOne({
      where: { tenant_id: tenantId, product_id: productId, warehouse_id: warehouseId },
    });

    if (stock) {
      stock.quantity = Number(stock.quantity) + quantity;
    } else {
      stock = this.stockRepository.create({
        tenant_id: tenantId,
        product_id: productId,
        warehouse_id: warehouseId,
        quantity,
        reserved_quantity: 0,
        cost_price: costPrice,
        batch_number: batchNumber || null,
        serial_number: serialNumber || null,
      });
    }

    await this.stockRepository.save(stock);
  }

  private async deductStock(
    tenantId: string,
    productId: string,
    warehouseId: string,
    quantity: number,
  ): Promise<void> {
    const stock = await this.stockRepository.findOne({
      where: { tenant_id: tenantId, product_id: productId, warehouse_id: warehouseId },
    });

    if (!stock || Number(stock.quantity) < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    stock.quantity = Number(stock.quantity) - quantity;
    await this.stockRepository.save(stock);
  }
}
