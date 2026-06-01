import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { ReportsService } from './reports.service';
import { ForecastService } from './forecast.service';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly reportsService: ReportsService,
    private readonly forecastService: ForecastService,
  ) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard summary' })
  async getDashboard(@CurrentTenant() tenantId: string) {
    return this.dashboardService.getSalesSummary(tenantId);
  }

  @Get('kpis')
  @ApiOperation({ summary: 'Get KPI metrics' })
  async getKpis(@CurrentTenant() tenantId: string) {
    return this.dashboardService.getKPIs(tenantId);
  }

  @Get('sales')
  @ApiOperation({ summary: 'Get sales analytics' })
  async getSalesReport(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.reportsService.generateSalesReport(
      tenantId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('inventory')
  @ApiOperation({ summary: 'Get inventory analytics' })
  async getInventoryReport(@CurrentTenant() tenantId: string) {
    return this.reportsService.generateInventoryReport(tenantId);
  }

  @Get('financial')
  @ApiOperation({ summary: 'Get financial analytics' })
  async getFinancialReport(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.reportsService.generateFinancialReport(
      tenantId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('forecasts')
  @ApiOperation({ summary: 'Get sales forecasts' })
  async getForecasts(@CurrentTenant() tenantId: string) {
    return this.forecastService.salesForecast(tenantId);
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Get top selling products' })
  async getTopProducts(@CurrentTenant() tenantId: string) {
    return this.dashboardService.getTopProducts(tenantId);
  }

  @Get('revenue-chart')
  @ApiOperation({ summary: 'Get revenue chart data' })
  async getRevenueChart(
    @Query('period') period: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.dashboardService.getRevenueChart(tenantId, period || 'monthly');
  }
}
