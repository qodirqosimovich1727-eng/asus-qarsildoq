import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupplierPaymentEntity } from './entities/supplier-payment.entity';
import { SupplierEntity } from './entities/supplier.entity';
import { PurchaseOrderEntity, PurchasePaymentStatus } from './entities/purchase-order.entity';
import { RecordPaymentDto } from './dto/record-payment.dto';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(SupplierPaymentEntity)
    private readonly paymentRepository: Repository<SupplierPaymentEntity>,
    @InjectRepository(SupplierEntity)
    private readonly supplierRepository: Repository<SupplierEntity>,
    @InjectRepository(PurchaseOrderEntity)
    private readonly orderRepository: Repository<PurchaseOrderEntity>,
  ) {}

  async recordPayment(dto: RecordPaymentDto): Promise<SupplierPaymentEntity> {
    const supplier = await this.supplierRepository.findOne({
      where: { id: dto.supplier_id, tenant_id: dto.tenant_id },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    const payment = this.paymentRepository.create({
      tenant_id: dto.tenant_id,
      supplier_id: dto.supplier_id,
      order_id: dto.order_id || null,
      amount: dto.amount,
      payment_method: dto.payment_method,
      reference_number: dto.reference_number || null,
      payment_date: new Date(dto.payment_date),
      notes: dto.notes || null,
    });

    const savedPayment = await this.paymentRepository.save(payment);

    // Update supplier outstanding debt
    supplier.outstanding_debt = Math.max(
      0,
      Number(supplier.outstanding_debt) - dto.amount,
    );
    await this.supplierRepository.save(supplier);

    // Update order payment status if applicable
    if (dto.order_id) {
      const order = await this.orderRepository.findOne({
        where: { id: dto.order_id },
      });
      if (order) {
        order.paid_amount = Number(order.paid_amount) + dto.amount;
        order.payment_status =
          Number(order.paid_amount) >= Number(order.total)
            ? PurchasePaymentStatus.PAID
            : PurchasePaymentStatus.PARTIAL;
        await this.orderRepository.save(order);
      }
    }

    return savedPayment;
  }

  async getOutstanding(tenantId: string): Promise<SupplierPaymentEntity[]> {
    return this.paymentRepository.find({
      where: { tenant_id: tenantId },
      order: { payment_date: 'DESC' },
    });
  }

  async getPaymentsBySupplier(
    tenantId: string,
    supplierId: string,
  ): Promise<SupplierPaymentEntity[]> {
    return this.paymentRepository.find({
      where: { tenant_id: tenantId, supplier_id: supplierId },
      order: { payment_date: 'DESC' },
    });
  }
}
