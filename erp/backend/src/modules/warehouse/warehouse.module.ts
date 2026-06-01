import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WarehouseEntity } from './entities/warehouse.entity';
import { StockItemEntity } from './entities/stock-item.entity';
import { InventoryMovementEntity } from './entities/inventory-movement.entity';
import { StockReservationEntity } from './entities/stock-reservation.entity';
import { WarehouseService } from './warehouse.service';
import { StockService } from './stock.service';
import { InventoryMovementService } from './inventory-movement.service';
import { WarehouseController } from './warehouse.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WarehouseEntity,
      StockItemEntity,
      InventoryMovementEntity,
      StockReservationEntity,
    ]),
  ],
  controllers: [WarehouseController],
  providers: [WarehouseService, StockService, InventoryMovementService],
  exports: [WarehouseService, StockService, InventoryMovementService],
})
export class WarehouseModule {}
