import React, { useMemo } from 'react';
import { 
  calculateTotalSales, 
  calculateTotalProfit, 
  calculateTotalOrders,
  calculateAverageOrderValue,
  groupByMonth,
  calculateTrend
} from '../utils/dataProcessor';
import AnimatedCounter from './AnimatedCounter';

const KPISection = ({ data, aggregation = 'monthly' }) => {
  const kpiData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        totalSales: 0,
        totalProfit: 0,
        totalRecords: 0,
        averageProfitMargin: 0,
        averageOrderValue: 0,
        salesTrend: { trend: 0, direction: 'neutral' },
        profitTrend: { trend: 0, direction: 'neutral' },
        ordersTrend: { trend: 0, direction: 'neutral' },
        marginTrend: { trend: 0, direction: 'neutral' }
      };
    }

    const totalSales = calculateTotalSales(data);
    const totalProfit = calculateTotalProfit(data);
    const totalRecords = calculateTotalOrders(data);
    const averageOrderValue = calculateAverageOrderValue(data);
    const averageProfitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

    // Calculate trends by comparing current period with previous period
    const monthlyData = groupByMonth(data);
    let trends = { salesTrend: { trend: 0, direction: 'neutral' }, profitTrend: { trend: 0, direction: 'neutral' }, ordersTrend: { trend: 0, direction: 'neutral' }, marginTrend: { trend: 0, direction: 'neutral' } };

    if (monthlyData.length >= 2) {
      const currentPeriod = monthlyData.slice(-1);
      const previousPeriod = monthlyData.slice(-2, -1);
      
      trends.salesTrend = calculateTrend(currentPeriod, previousPeriod, 'sales');
      trends.profitTrend = calculateTrend(currentPeriod, previousPeriod, 'profit');
      trends.ordersTrend = calculateTrend(currentPeriod, previousPeriod, 'orders');
      
      // Calculate margin trend
      const currentMargin = currentPeriod.reduce((sum, item) => sum + (item.profit / item.sales * 100), 0) / currentPeriod.length;
      const previousMargin = previousPeriod.reduce((sum, item) => sum + (item.profit / item.sales * 100), 0) / previousPeriod.length;
      const marginChange = previousMargin > 0 ? ((currentMargin - previousMargin) / previousMargin) * 100 : 0;
      trends.marginTrend = {
        trend: marginChange,
        direction: marginChange > 0 ? 'up' : marginChange < 0 ? 'down' : 'neutral'
      };
    }

    return {
      totalSales,
      totalProfit,
      totalRecords,
      averageProfitMargin,
      averageOrderValue,
      ...trends
    };
  }, [data, aggregation]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  const getTrendIcon = (direction) => {
    switch (direction) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      default:
        return '➡️';
    }
  };

  const getTrendColor = (direction) => {
    switch (direction) {
      case 'up':
        return '#10b981';
      case 'down':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="kpi-section">
      <div className="kpi-card">
        <div className="kpi-header">
          <h3>Total Sales</h3>
          <div className="kpi-icon sales">💰</div>
        </div>
        <div className="kpi-content">
          <p className="kpi-value">
            <AnimatedCounter 
              value={kpiData.totalSales} 
              duration={2000}
              prefix="₹"
              decimals={0}
            />
          </p>
          <div className="kpi-trend">
            <span className="trend-icon" style={{ color: getTrendColor(kpiData.salesTrend.direction) }}>
              {getTrendIcon(kpiData.salesTrend.direction)}
            </span>
            <span className="trend-value" style={{ color: getTrendColor(kpiData.salesTrend.direction) }}>
              {kpiData.salesTrend.trend.toFixed(1)}%
            </span>
          </div>
          <p className="kpi-label">Revenue</p>
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="kpi-header">
          <h3>Total Profit</h3>
          <div className="kpi-icon profit">📈</div>
        </div>
        <div className="kpi-content">
          <p className="kpi-value">
            <AnimatedCounter 
              value={kpiData.totalProfit} 
              duration={2000}
              prefix="₹"
              decimals={0}
            />
          </p>
          <div className="kpi-trend">
            <span className="trend-icon" style={{ color: getTrendColor(kpiData.profitTrend.direction) }}>
              {getTrendIcon(kpiData.profitTrend.direction)}
            </span>
            <span className="trend-value" style={{ color: getTrendColor(kpiData.profitTrend.direction) }}>
              {kpiData.profitTrend.trend.toFixed(1)}%
            </span>
          </div>
          <p className="kpi-label">Net Profit</p>
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="kpi-header">
          <h3>Avg Profit Margin</h3>
          <div className="kpi-icon margin">📊</div>
        </div>
        <div className="kpi-content">
          <p className="kpi-value">
            <AnimatedCounter 
              value={kpiData.averageProfitMargin} 
              duration={2000}
              suffix="%"
              decimals={1}
            />
          </p>
          <div className="kpi-trend">
            <span className="trend-icon" style={{ color: getTrendColor(kpiData.marginTrend.direction) }}>
              {getTrendIcon(kpiData.marginTrend.direction)}
            </span>
            <span className="trend-value" style={{ color: getTrendColor(kpiData.marginTrend.direction) }}>
              {kpiData.marginTrend.trend.toFixed(1)}%
            </span>
          </div>
          <p className="kpi-label">Percentage</p>
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="kpi-header">
          <h3>Total Records</h3>
          <div className="kpi-icon records">📋</div>
        </div>
        <div className="kpi-content">
          <p className="kpi-value">
            <AnimatedCounter 
              value={kpiData.totalRecords} 
              duration={2000}
              decimals={0}
            />
          </p>
          <div className="kpi-trend">
            <span className="trend-icon" style={{ color: getTrendColor(kpiData.ordersTrend.direction) }}>
              {getTrendIcon(kpiData.ordersTrend.direction)}
            </span>
            <span className="trend-value" style={{ color: getTrendColor(kpiData.ordersTrend.direction) }}>
              {kpiData.ordersTrend.trend.toFixed(1)}%
            </span>
          </div>
          <p className="kpi-label">Transactions</p>
        </div>
      </div>
    </div>
  );
};

export default KPISection;
