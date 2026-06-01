import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { ReportsService } from './reports.service';
import { ForecastService } from './forecast.service';
import { AnalyticsController } from './analytics.controller';

@Module({
  imports: [],
  controllers: [AnalyticsController],
  providers: [DashboardService, ReportsService, ForecastService],
  exports: [DashboardService, ReportsService, ForecastService],
})
export class AnalyticsModule {}
