import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { StockItemEntity } from './entities/stock-item.entity';
import { StockReservationEntity, ReservationStatus } from './entities/stock-reservation.entity';
import { StockFilterDto } from './dto/stock-filter.dto';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(StockItemEntity)
    private readonly stockRepository: Repository<StockItemEntity>,
    @InjectRepository(StockReservationEntity)
    private readonly reservationRepository: Repository<StockReservationEntity>,
  ) {}

  async getStockLevel(
    tenantId: string,
    productId: string,
    warehouseId?: string,
  ): Promise<{ quantity: number; reserved: number; available: number }> {
    const qb = this.stockRepository
      .createQueryBuilder('stock')
      .select('SUM(stock.quantity)', 'quantity')
      .addSelect('SUM(stock.reserved_quantity)', 'reserved')
      .where('stock.tenant_id = :tenantId', { tenantId })
      .andWhere('stock.product_id = :productId', { productId });

    if (warehouseId) {
      qb.andWhere('stock.warehouse_id = :warehouseId', { warehouseId });
    }

    const result = await qb.getRawOne();
    const quantity = Number(result?.quantity || 0);
    const reserved = Number(result?.reserved || 0);

    return {
      quantity,
      reserved,
      available: quantity - reserved,
    };
  }

  async getStock(
    tenantId: string,
    filter: StockFilterDto,
  ): Promise<{ data: StockItemEntity[]; total: number }> {
    const qb = this.stockRepository
      .createQueryBuilder('stock')
      .leftJoinAndSelect('stock.product', 'product')
      .leftJoinAndSelect('stock.warehouse', 'warehouse')
      .where('stock.tenant_id = :tenantId', { tenantId });

    if (filter.warehouse_id) {
      qb.andWhere('stock.warehouse_id = :warehouseId', { warehouseId: filter.warehouse_id });
    }

    if (filter.product_id) {
      qb.andWhere('stock.product_id = :productId', { productId: filter.product_id });
    }

    if (filter.batch_number) {
      qb.andWhere('stock.batch_number = :batchNumber', { batchNumber: filter.batch_number });
    }

    if (filter.low_stock_only) {
      qb.andWhere('stock.quantity <= product.min_stock_level');
    }

    qb.orderBy(`stock.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async reserveStock(
    tenantId: string,
    productId: string,
    warehouseId: string,
    quantity: number,
    referenceType: 'sale' | 'transfer',
    referenceId: string,
    expiresAt?: Date,
  ): Promise<StockReservationEntity> {
    const stock = await this.stockRepository.findOne({
      where: { tenant_id: tenantId, product_id: productId, warehouse_id: warehouseId },
    });

    if (!stock) {
      throw new NotFoundException('Stock item not found');
    }

    const available = Number(stock.quantity) - Number(stock.reserved_quantity);
    if (available < quantity) {
      throw new BadRequestException(`Insufficient stock. Available: ${available}, requested: ${quantity}`);
    }

    stock.reserved_quantity = Number(stock.reserved_quantity) + quantity;
    await this.stockRepository.save(stock);

    const reservation = this.reservationRepository.create({
      tenant_id: tenantId,
      product_id: productId,
      warehouse_id: warehouseId,
      quantity,
      reference_type: referenceType,
      reference_id: referenceId,
      expires_at: expiresAt || null,
      status: ReservationStatus.ACTIVE,
    });

    return this.reservationRepository.save(reservation);
  }

  async releaseReservation(reservationId: string): Promise<void> {
    const reservation = await this.reservationRepository.findOne({
      where: { id: reservationId, status: ReservationStatus.ACTIVE },
    });

    if (!reservation) {
      throw new NotFoundException('Active reservation not found');
    }

    const stock = await this.stockRepository.findOne({
      where: {
        tenant_id: reservation.tenant_id,
        product_id: reservation.product_id,
        warehouse_id: reservation.warehouse_id,
      },
    });

    if (stock) {
      stock.reserved_quantity = Math.max(0, Number(stock.reserved_quantity) - Number(reservation.quantity));
      await this.stockRepository.save(stock);
    }

    reservation.status = ReservationStatus.RELEASED;
    await this.reservationRepository.save(reservation);
  }

  async checkAvailability(
    tenantId: string,
    productId: string,
    warehouseId: string,
    requiredQuantity: number,
  ): Promise<boolean> {
    const { available } = await this.getStockLevel(tenantId, productId, warehouseId);
    return available >= requiredQuantity;
  }

  async getLowStockAlerts(tenantId: string): Promise<StockItemEntity[]> {
    return this.stockRepository
      .createQueryBuilder('stock')
      .leftJoinAndSelect('stock.product', 'product')
      .leftJoinAndSelect('stock.warehouse', 'warehouse')
      .where('stock.tenant_id = :tenantId', { tenantId })
      .andWhere('stock.quantity <= product.min_stock_level')
      .andWhere('product.min_stock_level > 0')
      .getMany();
  }

  async getStockValuation(tenantId: string, warehouseId?: string): Promise<{ total_value: number; items_count: number }> {
    const qb = this.stockRepository
      .createQueryBuilder('stock')
      .select('SUM(stock.quantity * stock.cost_price)', 'total_value')
      .addSelect('COUNT(*)', 'items_count')
      .where('stock.tenant_id = :tenantId', { tenantId });

    if (warehouseId) {
      qb.andWhere('stock.warehouse_id = :warehouseId', { warehouseId });
    }

    const result = await qb.getRawOne();
    return {
      total_value: Number(result?.total_value || 0),
      items_count: Number(result?.items_count || 0),
    };
  }
}
