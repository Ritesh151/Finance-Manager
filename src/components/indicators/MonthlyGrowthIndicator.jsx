import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { groupByMonth, calculateGrowthRate } from '../../utils/dataProcessor';
import PageLayout from '../PageLayout';

const MonthlyGrowthIndicator = ({ data }) => {
  const growthAnalysis = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        monthlyData: [],
        growthRates: [],
        averageGrowth: 0,
        bestMonth: null,
        worstMonth: null,
        trend: 'stable'
      };
    }

    const monthlyData = groupByMonth(data).map(month => ({
      month: new Date(month.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      sales: month.sales,
      profit: month.profit,
      orders: month.orders
    }));

    // Calculate month-over-month growth rates
    const growthRates = [];
    for (let i = 1; i < monthlyData.length; i++) {
      const current = monthlyData[i];
      const previous = monthlyData[i - 1];
      
      growthRates.push({
        month: current.month,
        salesGrowth: calculateGrowthRate(current.sales, previous.sales),
        profitGrowth: calculateGrowthRate(current.profit, previous.profit),
        ordersGrowth: calculateGrowthRate(current.orders, previous.orders)
      });
    }

    // Find best and worst performing months
    const bestMonth = growthRates.length > 0 
      ? growthRates.reduce((best, current) => 
          current.salesGrowth > best.salesGrowth ? current : best
        )
      : null;
    
    const worstMonth = growthRates.length > 0
      ? growthRates.reduce((worst, current) => 
          current.salesGrowth < worst.salesGrowth ? current : worst
        )
      : null;

    // Calculate average growth
    const averageGrowth = growthRates.length > 0
      ? growthRates.reduce((sum, g) => sum + g.salesGrowth, 0) / growthRates.length
      : 0;

    // Determine trend
    let trend = 'stable';
    if (averageGrowth > 10) trend = 'strong';
    else if (averageGrowth > 5) trend = 'moderate';
    else if (averageGrowth < -5) trend = 'declining';
    else if (averageGrowth < -10) trend = 'weak';

    return {
      monthlyData,
      growthRates,
      averageGrowth,
      bestMonth,
      worstMonth,
      trend
    };
  }, [data]);

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'strong': return '#10b981';
      case 'moderate': return '#3b82f6';
      case 'stable': return '#6b7280';
      case 'declining': return '#f59e0b';
      case 'weak': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getGrowthIcon = (growth) => {
    if (growth > 10) return '🚀';
    if (growth > 0) return '📈';
    if (growth > -5) return '➡️';
    return '📉';
  };

  const getBarColor = (growth) => {
    if (growth > 10) return '#10b981';
    if (growth > 0) return '#3b82f6';
    if (growth > -5) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <PageLayout 
      title="Monthly Growth Indicator"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Monthly Growth Indicator' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="trend-icon" style={{ fontSize: '1.5rem' }}>
              {getGrowthIcon(growthAnalysis.averageGrowth)}
            </span>
            <div>
              <div className="trend-text" style={{ color: getTrendColor(growthAnalysis.trend), fontSize: '1.2rem', fontWeight: 'bold' }}>
                {growthAnalysis.trend.charAt(0).toUpperCase() + growthAnalysis.trend.slice(1)}
              </div>
              <div className="growth-text">
                Avg Growth: {growthAnalysis.averageGrowth.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Average Growth</h3>
            <p className="metric-value" style={{ color: getTrendColor(growthAnalysis.trend) }}>
              {growthAnalysis.averageGrowth.toFixed(1)}%
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Best Month</h3>
            <p className="metric-value">
              {growthAnalysis.bestMonth ? (
                <>
                  <div>{growthAnalysis.bestMonth.month}</div>
                  <small>+{growthAnalysis.bestMonth.salesGrowth.toFixed(1)}%</small>
                </>
              ) : 'N/A'}
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Worst Month</h3>
            <p className="metric-value">
              {growthAnalysis.worstMonth ? (
                <>
                  <div>{growthAnalysis.worstMonth.month}</div>
                  <small>{growthAnalysis.worstMonth.salesGrowth.toFixed(1)}%</small>
                </>
              ) : 'N/A'}
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Growth Months</h3>
            <p className="metric-value">
              {growthAnalysis.growthRates.filter(g => g.salesGrowth > 0).length} / {growthAnalysis.growthRates.length}
            </p>
          </div>
        </div>

        <div className="indicator-chart">
          <h3>Month-over-Month Growth Rates</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={growthAnalysis.growthRates} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value, name) => [
                  `${value.toFixed(1)}%`, 
                  name === 'salesGrowth' ? 'Sales Growth' : 
                  name === 'profitGrowth' ? 'Profit Growth' : 'Orders Growth'
                ]}
                labelStyle={{ color: '#333' }}
              />
              <Bar dataKey="salesGrowth" name="Sales Growth">
                {growthAnalysis.growthRates.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.salesGrowth)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="indicator-chart">
          <h3>Growth Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={growthAnalysis.growthRates} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value, name) => [
                  `${value.toFixed(1)}%`, 
                  name === 'salesGrowth' ? 'Sales Growth' : 
                  name === 'profitGrowth' ? 'Profit Growth' : 'Orders Growth'
                ]}
                labelStyle={{ color: '#333' }}
              />
              <Bar dataKey="salesGrowth" fill="#3b82f6" name="Sales Growth" />
              <Bar dataKey="profitGrowth" fill="#10b981" name="Profit Growth" />
              <Bar dataKey="ordersGrowth" fill="#f59e0b" name="Orders Growth" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="indicator-insights">
          <h3>Growth Analysis & Insights</h3>
          <div className="insights-list">
            <div className={`insight-item ${growthAnalysis.trend === 'strong' || growthAnalysis.trend === 'moderate' ? 'good' : growthAnalysis.trend === 'weak' || growthAnalysis.trend === 'declining' ? 'danger' : 'warning'}`}>
              <strong>Growth Trend:</strong> Your business is showing {growthAnalysis.trend} growth 
              {growthAnalysis.trend === 'strong' ? ' - Excellent performance!' : 
               growthAnalysis.trend === 'moderate' ? ' - Keep up the momentum!' :
               growthAnalysis.trend === 'declining' || growthAnalysis.trend === 'weak' ? ' - Action needed to reverse trend.' :
               ' - Monitor for improvement.'}
            </div>
            
            {growthAnalysis.bestMonth && (
              <div className="insight-item good">
                <strong>Peak Performance:</strong> {growthAnalysis.bestMonth.month} was your best month with {growthAnalysis.bestMonth.salesGrowth.toFixed(1)}% growth.
              </div>
            )}
            
            {growthAnalysis.worstMonth && growthAnalysis.worstMonth.salesGrowth < 0 && (
              <div className="insight-item warning">
                <strong>Challenge Month:</strong> {growthAnalysis.worstMonth.month} experienced {Math.abs(growthAnalysis.worstMonth.salesGrowth).toFixed(1)}% decline.
              </div>
            )}
            
            <div className="insight-item">
              <strong>Growth Consistency:</strong> {growthAnalysis.growthRates.filter(g => g.salesGrowth > 0).length} out of {growthAnalysis.growthRates.length} months showed positive growth.
            </div>
            
            {growthAnalysis.growthRates.length > 0 && (
              <div className="insight-item">
                <strong>Growth Range:</strong> Growth rates ranged from {Math.min(...growthAnalysis.growthRates.map(g => g.salesGrowth)).toFixed(1)}% to {Math.max(...growthAnalysis.growthRates.map(g => g.salesGrowth)).toFixed(1)}%.
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default MonthlyGrowthIndicator;
