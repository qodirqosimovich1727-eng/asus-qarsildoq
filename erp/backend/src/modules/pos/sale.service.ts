import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { SaleEntity, SaleStatus } from './entities/sale.entity';
import { SaleItemEntity } from './entities/sale-item.entity';
import { SaleReturnEntity, ReturnStatus } from './entities/sale-return.entity';
import { PosSessionEntity } from './entities/pos-session.entity';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleReturnDto } from './dto/sale-return.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class SaleService {
  constructor(
    @InjectRepository(SaleEntity)
    private readonly saleRepository: Repository<SaleEntity>,
    @InjectRepository(SaleItemEntity)
    private readonly saleItemRepository: Repository<SaleItemEntity>,
    @InjectRepository(SaleReturnEntity)
    private readonly returnRepository: Repository<SaleReturnEntity>,
    @InjectRepository(PosSessionEntity)
    private readonly sessionRepository: Repository<PosSessionEntity>,
  ) {}

  async createSale(dto: CreateSaleDto): Promise<SaleEntity> {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Sale must have at least one item');
    }

    const receiptNumber = await this.generateReceiptNumber(dto.tenant_id);

    let subtotal = 0;
    const saleItems: Partial<SaleItemEntity>[] = [];

    for (const item of dto.items) {
      const itemTotal = item.quantity * item.price - (item.discount || 0);
      subtotal += itemTotal;

      saleItems.push({
        tenant_id: dto.tenant_id,
        product_id: item.product_id,
        product_name: '',
        variant_id: item.variant_id || null,
        quantity: item.quantity,
        unit_price: item.price,
        discount: item.discount || 0,
        tax_amount: 0,
        total: itemTotal,
        cost_price: 0,
        serial_number: item.serial_number || null,
      });
    }

    let discountAmount = dto.discount_amount || 0;
    if (dto.discount_type === 'percentage' && dto.discount_amount) {
      discountAmount = subtotal * (dto.discount_amount / 100);
    }

    const total = subtotal - discountAmount;
    const changeGiven = dto.cash_received ? dto.cash_received - total : null;

    const sale = this.saleRepository.create({
      tenant_id: dto.tenant_id,
      receipt_number: receiptNumber,
      session_id: dto.session_id || null,
      terminal_id: dto.terminal_id || null,
      cashier_id: dto.cashier_id,
      customer_id: dto.customer_id || null,
      items_count: dto.items.length,
      subtotal,
      discount_amount: discountAmount,
      discount_type: dto.discount_type || null,
      tax_amount: 0,
      total,
      payment_method: dto.payment_method,
      payment_details: dto.payment_details || null,
      cash_received: dto.cash_received || null,
      change_given: changeGiven,
      status: SaleStatus.COMPLETED,
      notes: dto.notes || null,
      completed_at: new Date(),
    });

    const savedSale = await this.saleRepository.save(sale);

    for (const item of saleItems) {
      item.sale_id = savedSale.id;
    }
    await this.saleItemRepository.save(saleItems as SaleItemEntity[]);

    if (dto.session_id) {
      await this.sessionRepository
        .createQueryBuilder()
        .update(PosSessionEntity)
        .set({
          total_sales: () => `total_sales + ${total}`,
          total_transactions: () => 'total_transactions + 1',
        })
        .where('id = :id', { id: dto.session_id })
        .execute();
    }

    return savedSale;
  }

  async processSaleReturn(dto: SaleReturnDto): Promise<SaleReturnEntity> {
    const sale = await this.saleRepository.findOne({
      where: { id: dto.sale_id, tenant_id: dto.tenant_id },
      relations: ['items'],
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    if (sale.status === SaleStatus.VOIDED) {
      throw new BadRequestException('Cannot return a voided sale');
    }

    const returnNumber = await this.generateReturnNumber(dto.tenant_id);

    let subtotal = 0;
    const returnItems: Array<{
      product_id: string;
      product_name: string;
      quantity: number;
      unit_price: number;
      total: number;
      reason?: string;
    }> = [];

    for (const returnItem of dto.items) {
      const saleItem = sale.items.find((i) => i.product_id === returnItem.product_id);
      if (!saleItem) {
        throw new BadRequestException(`Product ${returnItem.product_id} was not in this sale`);
      }

      if (returnItem.quantity > Number(saleItem.quantity)) {
        throw new BadRequestException(`Return quantity exceeds sold quantity for product ${returnItem.product_id}`);
      }

      const itemTotal = returnItem.quantity * Number(saleItem.unit_price);
      subtotal += itemTotal;

      returnItems.push({
        product_id: returnItem.product_id,
        product_name: saleItem.product_name,
        quantity: returnItem.quantity,
        unit_price: Number(saleItem.unit_price),
        total: itemTotal,
        reason: returnItem.reason,
      });
    }

    const saleReturn = this.returnRepository.create({
      tenant_id: dto.tenant_id,
      sale_id: dto.sale_id,
      return_number: returnNumber,
      cashier_id: dto.cashier_id,
      customer_id: sale.customer_id,
      items: returnItems,
      subtotal,
      total: subtotal,
      reason: dto.reason,
      refund_method: dto.refund_method || null,
      status: ReturnStatus.COMPLETED,
      returned_at: new Date(),
    });

    const savedReturn = await this.returnRepository.save(saleReturn);

    const allItemsReturned = dto.items.length === sale.items.length;
    sale.status = allItemsReturned ? SaleStatus.RETURNED : SaleStatus.PARTIALLY_RETURNED;
    await this.saleRepository.save(sale);

    return savedReturn;
  }

  async findAll(
    tenantId: string,
    filter: PaginationDto,
  ): Promise<{ data: SaleEntity[]; total: number }> {
    const qb = this.saleRepository
      .createQueryBuilder('sale')
      .where('sale.tenant_id = :tenantId', { tenantId })
      .orderBy(`sale.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId?: string): Promise<SaleEntity> {
    const where: any = { id };
    if (tenantId) where.tenant_id = tenantId;
    const sale = await this.saleRepository.findOne({
      where,
      relations: ['items', 'session'],
    });
    if (!sale) {
      throw new NotFoundException('Sale not found');
    }
    return sale;
  }

  async getDailySummary(tenantId: string, date: Date): Promise<{
    total_sales: number;
    total_transactions: number;
    total_returns: number;
    net_sales: number;
    average_sale: number;
    payment_breakdown: Record<string, number>;
  }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const sales = await this.saleRepository.find({
      where: {
        tenant_id: tenantId,
        completed_at: Between(startOfDay, endOfDay),
      },
    });

    const totalSales = sales.reduce((sum, s) => sum + Number(s.total), 0);
    const totalTransactions = sales.length;

    const returns = await this.returnRepository.find({
      where: {
        tenant_id: tenantId,
        returned_at: Between(startOfDay, endOfDay),
      },
    });
    const totalReturns = returns.reduce((sum, r) => sum + Number(r.total), 0);

    const paymentBreakdown: Record<string, number> = {};
    for (const sale of sales) {
      const method = sale.payment_method;
      paymentBreakdown[method] = (paymentBreakdown[method] || 0) + Number(sale.total);
    }

    return {
      total_sales: totalSales,
      total_transactions: totalTransactions,
      total_returns: totalReturns,
      net_sales: totalSales - totalReturns,
      average_sale: totalTransactions > 0 ? totalSales / totalTransactions : 0,
      payment_breakdown: paymentBreakdown,
    };
  }

  async generateReceipt(saleId: string, tenantId?: string): Promise<{
    sale: SaleEntity;
    receipt_text: string;
  }> {
    const sale = await this.findById(saleId, tenantId);
    const lines: string[] = [];
    lines.push(`Receipt #${sale.receipt_number}`);
    lines.push(`Date: ${sale.completed_at.toISOString()}`);
    lines.push('---');

    if (sale.items) {
      for (const item of sale.items) {
        lines.push(`${item.product_name} x${item.quantity} = ${item.total}`);
      }
    }

    lines.push('---');
    lines.push(`Subtotal: ${sale.subtotal}`);
    if (Number(sale.discount_amount) > 0) {
      lines.push(`Discount: -${sale.discount_amount}`);
    }
    lines.push(`Total: ${sale.total}`);
    lines.push(`Payment: ${sale.payment_method}`);

    return { sale, receipt_text: lines.join('\n') };
  }

  private async generateReceiptNumber(tenantId: string): Promise<string> {
    const result = await this.saleRepository.query(
      `SELECT COALESCE(MAX(CAST(SUBSTRING(receipt_number FROM 5) AS INTEGER)), 0) + 1 AS next_num
       FROM sales
       WHERE tenant_id = $1
       FOR UPDATE`,
      [tenantId],
    );
    const nextNum = result[0]?.next_num || 1;
    return `RCP-${nextNum.toString().padStart(8, '0')}`;
  }

  private async generateReturnNumber(tenantId: string): Promise<string> {
    const result = await this.returnRepository.query(
      `SELECT COALESCE(MAX(CAST(SUBSTRING(return_number FROM 5) AS INTEGER)), 0) + 1 AS next_num
       FROM sale_returns
       WHERE tenant_id = $1
       FOR UPDATE`,
      [tenantId],
    );
    const nextNum = result[0]?.next_num || 1;
    return `RET-${nextNum.toString().padStart(8, '0')}`;
  }
}
