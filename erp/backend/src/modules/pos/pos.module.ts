import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PosTerminalEntity } from './entities/pos-terminal.entity';
import { PosSessionEntity } from './entities/pos-session.entity';
import { SaleEntity } from './entities/sale.entity';
import { SaleItemEntity } from './entities/sale-item.entity';
import { SaleReturnEntity } from './entities/sale-return.entity';
import { PosService } from './pos.service';
import { SaleService } from './sale.service';
import { PosController } from './pos.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PosTerminalEntity,
      PosSessionEntity,
      SaleEntity,
      SaleItemEntity,
      SaleReturnEntity,
    ]),
  ],
  controllers: [PosController],
  providers: [PosService, SaleService],
  exports: [PosService, SaleService],
})
export class PosModule {}
