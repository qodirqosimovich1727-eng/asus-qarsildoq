import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BomEntity } from './entities/bom.entity';
import { BomComponentEntity } from './entities/bom-component.entity';
import { ProductionOrderEntity } from './entities/production-order.entity';
import { ProductionStageEntity } from './entities/production-stage.entity';
import { BomService } from './bom.service';
import { ProductionService } from './production.service';
import { ManufacturingAnalyticsService } from './analytics.service';
import { ManufacturingController } from './manufacturing.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BomEntity,
      BomComponentEntity,
      ProductionOrderEntity,
      ProductionStageEntity,
    ]),
  ],
  controllers: [ManufacturingController],
  providers: [BomService, ProductionService, ManufacturingAnalyticsService],
  exports: [BomService, ProductionService],
})
export class ManufacturingModule {}
