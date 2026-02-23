import React, { useMemo } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
  calculateTotalSales, 
  calculateTotalProfit, 
  groupByMonth,
  groupByCategory,
  calculateGrowthRate 
} from '../utils/dataProcessor';

const Analytics = ({ data }) => {
  const analyticsData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        monthlyData: [],
        categoryData: [],
        growthData: [],
        profitTrend: [],
        salesDistribution: [],
        metrics: {
          totalRevenue: 0,
          totalProfit: 0,
          profitMargin: 0,
          averageMonthlySales: 0,
          growthRate: 0
        }
      };
    }

    const monthlyData = groupByMonth(data);
    const categoryData = groupByCategory(data);
    
    // Calculate growth rates
    const growthData = [];
    for (let i = 1; i < monthlyData.length; i++) {
      const current = monthlyData[i];
      const previous = monthlyData[i - 1];
      
      growthData.push({
        month: current.month,
        salesGrowth: calculateGrowthRate(current.sales, previous.sales),
        profitGrowth: calculateGrowthRate(current.profit, previous.profit),
        ordersGrowth: calculateGrowthRate(current.orders, previous.orders)
      });
    }

    // Prepare profit trend data
    const profitTrend = data.map(row => ({
      date: new Date(row.Date || row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      profit: parseFloat(row.Profit || row.profit) || 0,
      sales: parseFloat(row.Sales || row.sales) || 0
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    // Prepare sales distribution
    const salesDistribution = categoryData.map(cat => ({
      name: cat.category,
      value: cat.sales,
      percentage: ((cat.sales / calculateTotalSales(data)) * 100).toFixed(1)
    }));

    const totalRevenue = calculateTotalSales(data);
    const totalProfit = calculateTotalProfit(data);
    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    const averageMonthlySales = monthlyData.length > 0 ? totalRevenue / monthlyData.length : 0;
    const overallGrowthRate = growthData.length > 0 ? 
      growthData.reduce((sum, item) => sum + item.salesGrowth, 0) / growthData.length : 0;

    return {
      monthlyData,
      categoryData,
      growthData,
      profitTrend,
      salesDistribution,
      metrics: {
        totalRevenue,
        totalProfit,
        profitMargin,
        averageMonthlySales,
        growthRate: overallGrowthRate
      }
    };
  }, [data]);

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

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h2>Advanced Analytics</h2>
        <p>Deep insights and performance metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <p className="metric-value">{formatCurrency(analyticsData.metrics.totalRevenue)}</p>
        </div>
        <div className="metric-card">
          <h3>Profit Margin</h3>
          <p className="metric-value">{formatPercentage(analyticsData.metrics.profitMargin)}</p>
        </div>
        <div className="metric-card">
          <h3>Avg Monthly Sales</h3>
          <p className="metric-value">{formatCurrency(analyticsData.metrics.averageMonthlySales)}</p>
        </div>
        <div className="metric-card">
          <h3>Growth Rate</h3>
          <p className="metric-value">{formatPercentage(analyticsData.metrics.growthRate)}</p>
        </div>
      </div>

      {/* Growth Analysis */}
      <div className="analytics-section">
        <h3>Growth Analysis</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.growthData}>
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
                tickFormatter={formatPercentage}
              />
              <Tooltip 
                formatter={(value, name) => [
                  formatPercentage(value), 
                  name === 'salesGrowth' ? 'Sales Growth' : 
                  name === 'profitGrowth' ? 'Profit Growth' : 'Orders Growth'
                ]}
                labelStyle={{ color: '#333' }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="salesGrowth" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Sales Growth"
              />
              <Line 
                type="monotone" 
                dataKey="profitGrowth" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Profit Growth"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales Distribution */}
      <div className="analytics-section">
        <h3>Sales Distribution</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.salesDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ percentage }) => `${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {analyticsData.salesDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [formatCurrency(value), 'Sales']}
                labelStyle={{ color: '#333' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Profit Trend Analysis */}
      <div className="analytics-section">
        <h3>Profit Trend Analysis</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analyticsData.profitTrend}>
              <defs>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={formatCurrency}
              />
              <Tooltip 
                formatter={(value, name) => [formatCurrency(value), name === 'profit' ? 'Profit' : 'Sales']}
                labelStyle={{ color: '#333' }}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={2}
                fill="url(#colorProfit)"
                name="Profit"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="analytics-section">
        <h3>Performance Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <h4>Best Performing Month</h4>
            <p>
              {analyticsData.monthlyData.length > 0 ? (
                <>
                  {new Date(analyticsData.monthlyData.reduce((best, current) => 
                    current.sales > best.sales ? current : best
                  ).month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  <br />
                  <span className="insight-value">
                    {formatCurrency(Math.max(...analyticsData.monthlyData.map(m => m.sales)))}
                  </span>
                </>
              ) : 'No data available'}
            </p>
          </div>
          
          <div className="insight-card">
            <h4>Top Category</h4>
            <p>
              {analyticsData.categoryData.length > 0 ? (
                <>
                  {analyticsData.categoryData[0].category}
                  <br />
                  <span className="insight-value">
                    {formatCurrency(analyticsData.categoryData[0].sales)}
                  </span>
                </>
              ) : 'No data available'}
            </p>
          </div>
          
          <div className="insight-card">
            <h4>Average Order Value</h4>
            <p>
              <span className="insight-value">
                {formatCurrency(analyticsData.metrics.totalRevenue / (data.length || 1))}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
