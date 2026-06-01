import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupplierEntity } from './entities/supplier.entity';
import { PurchaseOrderEntity } from './entities/purchase-order.entity';
import { PurchaseOrderItemEntity } from './entities/purchase-order-item.entity';
import { SupplierPaymentEntity } from './entities/supplier-payment.entity';
import { SupplierService } from './supplier.service';
import { PurchaseOrderService } from './purchase-order.service';
import { PaymentService } from './payment.service';
import { PurchasingController } from './purchasing.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SupplierEntity,
      PurchaseOrderEntity,
      PurchaseOrderItemEntity,
      SupplierPaymentEntity,
    ]),
  ],
  controllers: [PurchasingController],
  providers: [SupplierService, PurchaseOrderService, PaymentService],
  exports: [SupplierService, PurchaseOrderService, PaymentService],
})
export class PurchasingModule {}
