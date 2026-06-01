import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PurchaseOrderEntity,
  PurchaseOrderStatus,
} from './entities/purchase-order.entity';
import { PurchaseOrderItemEntity } from './entities/purchase-order-item.entity';
import { SupplierEntity } from './entities/supplier.entity';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceiveItemsDto } from './dto/receive-items.dto';

@Injectable()
export class PurchaseOrderService {
  constructor(
    @InjectRepository(PurchaseOrderEntity)
    private readonly orderRepository: Repository<PurchaseOrderEntity>,
    @InjectRepository(PurchaseOrderItemEntity)
    private readonly itemRepository: Repository<PurchaseOrderItemEntity>,
    @InjectRepository(SupplierEntity)
    private readonly supplierRepository: Repository<SupplierEntity>,
  ) {}

  async create(dto: CreatePurchaseOrderDto): Promise<PurchaseOrderEntity> {
    const orderNumber = await this.generateOrderNumber(dto.tenant_id);

    let subtotal = 0;
    const orderItems: Partial<PurchaseOrderItemEntity>[] = [];

    for (const item of dto.items) {
      const itemTotal = item.quantity * item.unit_price * (1 - (item.discount || 0) / 100);
      subtotal += itemTotal;

      orderItems.push({
        tenant_id: dto.tenant_id,
        product_id: item.product_id,
        quantity_ordered: item.quantity,
        quantity_received: 0,
        unit_price: item.unit_price,
        discount: item.discount || 0,
        tax_rate: item.tax_rate || 0,
        total: itemTotal,
        notes: item.notes || null,
      });
    }

    const taxAmount = subtotal * 0;
    const total = subtotal + taxAmount + (dto.shipping_cost || 0) - (dto.discount || 0);

    const order = this.orderRepository.create({
      tenant_id: dto.tenant_id,
      order_number: orderNumber,
      supplier_id: dto.supplier_id,
      warehouse_id: dto.warehouse_id,
      status: PurchaseOrderStatus.DRAFT,
      items_count: dto.items.length,
      subtotal,
      tax_amount: taxAmount,
      shipping_cost: dto.shipping_cost || 0,
      discount: dto.discount || 0,
      total,
      currency: dto.currency || 'USD',
      exchange_rate: 1,
      expected_delivery_date: dto.expected_delivery_date
        ? new Date(dto.expected_delivery_date)
        : null,
      notes: dto.notes || null,
      created_by: dto.created_by,
    });

    const savedOrder = await this.orderRepository.save(order);

    for (const item of orderItems) {
      item.order_id = savedOrder.id;
    }
    await this.itemRepository.save(orderItems as PurchaseOrderItemEntity[]);

    return savedOrder;
  }

  async findAll(tenantId: string): Promise<PurchaseOrderEntity[]> {
    return this.orderRepository.find({
      where: { tenant_id: tenantId },
      relations: ['supplier'],
      order: { created_at: 'DESC' },
    });
  }

  async findById(id: string, tenantId?: string): Promise<PurchaseOrderEntity> {
    const where: any = { id };
    if (tenantId) where.tenant_id = tenantId;
    const order = await this.orderRepository.findOne({
      where,
      relations: ['supplier', 'items'],
    });
    if (!order) {
      throw new NotFoundException('Purchase order not found');
    }
    return order;
  }

  async approve(id: string, approvedBy: string, tenantId?: string): Promise<PurchaseOrderEntity> {
    const order = await this.findById(id, tenantId);
    if (order.status !== PurchaseOrderStatus.DRAFT) {
      throw new BadRequestException('Only draft orders can be approved');
    }
    order.status = PurchaseOrderStatus.SENT;
    order.approved_by = approvedBy;
    order.approved_at = new Date();
    return this.orderRepository.save(order);
  }

  async receiveItems(id: string, dto: ReceiveItemsDto): Promise<PurchaseOrderEntity> {
    const order = await this.findById(id, dto.tenant_id);

    if (
      order.status !== PurchaseOrderStatus.SENT &&
      order.status !== PurchaseOrderStatus.CONFIRMED &&
      order.status !== PurchaseOrderStatus.PARTIALLY_RECEIVED
    ) {
      throw new BadRequestException('Order is not in a receivable state');
    }

    for (const receiveItem of dto.items) {
      const orderItem = order.items.find((i) => i.id === receiveItem.item_id);
      if (!orderItem) {
        throw new BadRequestException(`Item ${receiveItem.item_id} not found in order`);
      }
      orderItem.quantity_received =
        Number(orderItem.quantity_received) + receiveItem.quantity_received;
      await this.itemRepository.save(orderItem);
    }

    const updatedOrder = await this.findById(id, dto.tenant_id);
    const allReceived = updatedOrder.items.every(
      (item) => Number(item.quantity_received) >= Number(item.quantity_ordered),
    );

    updatedOrder.status = allReceived
      ? PurchaseOrderStatus.RECEIVED
      : PurchaseOrderStatus.PARTIALLY_RECEIVED;

    if (allReceived) {
      updatedOrder.actual_delivery_date = new Date();
    }

    return this.orderRepository.save(updatedOrder);
  }

  async cancel(id: string, tenantId?: string): Promise<PurchaseOrderEntity> {
    const order = await this.findById(id, tenantId);
    if (order.status === PurchaseOrderStatus.RECEIVED) {
      throw new BadRequestException('Cannot cancel a fully received order');
    }
    order.status = PurchaseOrderStatus.CANCELLED;
    return this.orderRepository.save(order);
  }

  async getAutoSuggestPurchases(tenantId: string): Promise<
    Array<{ product_id: string; suggested_quantity: number; current_stock: number; min_stock: number }>
  > {
    // Returns products that are below minimum stock level
    const results = await this.orderRepository.query(
      `SELECT p.id as product_id, 
              COALESCE(SUM(s.quantity), 0) as current_stock,
              p.min_stock_level as min_stock,
              (p.max_stock_level - COALESCE(SUM(s.quantity), 0)) as suggested_quantity
       FROM products p
       LEFT JOIN stock_items s ON s.product_id = p.id AND s.tenant_id = p.tenant_id
       WHERE p.tenant_id = $1 
         AND p.is_active = true
         AND p.min_stock_level > 0
       GROUP BY p.id
       HAVING COALESCE(SUM(s.quantity), 0) <= p.min_stock_level`,
      [tenantId],
    );

    return results;
  }

  private async generateOrderNumber(tenantId: string): Promise<string> {
    const count = await this.orderRepository.count({ where: { tenant_id: tenantId } });
    return `PO-${(count + 1).toString().padStart(6, '0')}`;
  }
}
