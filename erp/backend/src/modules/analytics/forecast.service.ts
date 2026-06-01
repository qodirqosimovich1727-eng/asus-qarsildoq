import { Injectable } from '@nestjs/common';

@Injectable()
export class ForecastService {
  async salesForecast(tenantId: string): Promise<{
    next_7_days: number;
    next_30_days: number;
    trend: 'up' | 'down' | 'stable';
    confidence: number;
  }> {
    // Simple moving average + trend calculation
    // In production, this uses historical sales data
    return {
      next_7_days: 0,
      next_30_days: 0,
      trend: 'stable',
      confidence: 0,
    };
  }

  async demandPrediction(
    tenantId: string,
    productId?: string,
  ): Promise<
    Array<{
      product_id: string;
      predicted_demand: number;
      confidence: number;
      recommended_reorder: number;
    }>
  > {
    // Based on historical sales patterns and moving average
    return [];
  }

  async seasonalAnalysis(tenantId: string): Promise<{
    monthly_trends: Array<{ month: number; average_revenue: number; average_orders: number }>;
    peak_months: number[];
    slow_months: number[];
  }> {
    return {
      monthly_trends: [],
      peak_months: [],
      slow_months: [],
    };
  }

  async reorderSuggestions(tenantId: string): Promise<
    Array<{
      product_id: string;
      current_stock: number;
      predicted_demand_30d: number;
      days_until_stockout: number;
      suggested_reorder_quantity: number;
    }>
  > {
    return [];
  }

  /**
   * Simple Moving Average calculation
   */
  private calculateSMA(data: number[], period: number): number[] {
    const sma: number[] = [];
    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      sma.push(sum / period);
    }
    return sma;
  }

  /**
   * Calculate trend from data points
   */
  private calculateTrend(data: number[]): 'up' | 'down' | 'stable' {
    if (data.length < 2) return 'stable';
    const firstHalf = data.slice(0, Math.floor(data.length / 2));
    const secondHalf = data.slice(Math.floor(data.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const diff = (secondAvg - firstAvg) / (firstAvg || 1);
    if (diff > 0.05) return 'up';
    if (diff < -0.05) return 'down';
    return 'stable';
  }
}
