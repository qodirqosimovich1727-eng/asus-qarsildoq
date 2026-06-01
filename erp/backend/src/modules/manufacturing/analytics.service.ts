import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductionOrderEntity, ProductionOrderStatus } from './entities/production-order.entity';

@Injectable()
export class ManufacturingAnalyticsService {
  constructor(
    @InjectRepository(ProductionOrderEntity)
    private readonly orderRepository: Repository<ProductionOrderEntity>,
  ) {}

  async productionEfficiency(tenantId: string): Promise<{
    total_orders: number;
    completed_orders: number;
    completion_rate: number;
    average_variance: number;
  }> {
    const allOrders = await this.orderRepository.find({
      where: { tenant_id: tenantId },
    });

    const completedOrders = allOrders.filter(
      (o) => o.status === ProductionOrderStatus.COMPLETED,
    );

    const variances = completedOrders.map(
      (o) => Number(o.actual_cost) - Number(o.estimated_cost),
    );
    const averageVariance =
      variances.length > 0
        ? variances.reduce((sum, v) => sum + v, 0) / variances.length
        : 0;

    return {
      total_orders: allOrders.length,
      completed_orders: completedOrders.length,
      completion_rate: allOrders.length > 0 ? completedOrders.length / allOrders.length : 0,
      average_variance: averageVariance,
    };
  }

  async materialUsage(tenantId: string): Promise<{
    total_estimated_cost: number;
    total_actual_cost: number;
    waste_ratio: number;
  }> {
    const completed = await this.orderRepository.find({
      where: { tenant_id: tenantId, status: ProductionOrderStatus.COMPLETED },
    });

    const totalEstimated = completed.reduce((sum, o) => sum + Number(o.estimated_cost), 0);
    const totalActual = completed.reduce((sum, o) => sum + Number(o.actual_cost), 0);

    return {
      total_estimated_cost: totalEstimated,
      total_actual_cost: totalActual,
      waste_ratio: totalEstimated > 0 ? (totalActual - totalEstimated) / totalEstimated : 0,
    };
  }

  async costAnalysis(tenantId: string): Promise<{
    by_product: Record<string, { count: number; total_cost: number; avg_cost: number }>;
  }> {
    const orders = await this.orderRepository.find({
      where: { tenant_id: tenantId, status: ProductionOrderStatus.COMPLETED },
    });

    const byProduct: Record<string, { count: number; total_cost: number; avg_cost: number }> = {};
    for (const order of orders) {
      if (!byProduct[order.product_id]) {
        byProduct[order.product_id] = { count: 0, total_cost: 0, avg_cost: 0 };
      }
      byProduct[order.product_id].count++;
      byProduct[order.product_id].total_cost += Number(order.actual_cost);
    }

    for (const key of Object.keys(byProduct)) {
      byProduct[key].avg_cost = byProduct[key].total_cost / byProduct[key].count;
    }

    return { by_product: byProduct };
  }
}
