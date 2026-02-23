import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  calculateTotalSales, 
  calculateTotalProfit, 
  groupByMonth,
  groupByCategory 
} from '../utils/dataProcessor';

const Reports = ({ data }) => {
  const reportsData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        monthlyData: [],
        categoryData: [],
        topPerformers: [],
        summary: {
          totalSales: 0,
          totalProfit: 0,
          totalOrders: 0,
          averageOrderValue: 0
        }
      };
    }

    const monthlyData = groupByMonth(data);
    const categoryData = groupByCategory(data);
    const topPerformers = categoryData.slice(0, 5);
    
    const summary = {
      totalSales: calculateTotalSales(data),
      totalProfit: calculateTotalProfit(data),
      totalOrders: data.length,
      averageOrderValue: calculateTotalSales(data) / data.length
    };

    return {
      monthlyData,
      categoryData,
      topPerformers,
      summary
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

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h2>Sales Reports</h2>
        <p>Comprehensive analysis of your sales data</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <h3>Total Revenue</h3>
          <p className="summary-value">{formatCurrency(reportsData.summary.totalSales)}</p>
        </div>
        <div className="summary-card">
          <h3>Total Profit</h3>
          <p className="summary-value">{formatCurrency(reportsData.summary.totalProfit)}</p>
        </div>
        <div className="summary-card">
          <h3>Total Orders</h3>
          <p className="summary-value">{formatNumber(reportsData.summary.totalOrders)}</p>
        </div>
        <div className="summary-card">
          <h3>Average Order Value</h3>
          <p className="summary-value">{formatCurrency(reportsData.summary.averageOrderValue)}</p>
        </div>
      </div>

      {/* Monthly Performance Chart */}
      <div className="report-section">
        <h3>Monthly Performance</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportsData.monthlyData}>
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
                tickFormatter={formatCurrency}
              />
              <Tooltip 
                formatter={(value, name) => [formatCurrency(value), name === 'sales' ? 'Sales' : 'Profit']}
                labelStyle={{ color: '#333' }}
              />
              <Bar dataKey="sales" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="profit" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Performing Categories */}
      <div className="report-section">
        <h3>Top Performing Categories</h3>
        <div className="top-categories">
          {reportsData.topPerformers.map((category, index) => (
            <div key={category.category} className="category-item">
              <div className="category-rank">#{index + 1}</div>
              <div className="category-info">
                <h4>{category.category}</h4>
                <p>Sales: {formatCurrency(category.sales)}</p>
                <p>Orders: {formatNumber(category.orders)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Category Table */}
      <div className="report-section">
        <h3>Category Breakdown</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Sales</th>
                <th>Profit</th>
                <th>Orders</th>
                <th>Profit Margin</th>
              </tr>
            </thead>
            <tbody>
              {reportsData.categoryData.map((category) => {
                const profitMargin = category.sales > 0 ? (category.profit / category.sales) * 100 : 0;
                return (
                  <tr key={category.category}>
                    <td>{category.category}</td>
                    <td>{formatCurrency(category.sales)}</td>
                    <td>{formatCurrency(category.profit)}</td>
                    <td>{formatNumber(category.orders)}</td>
                    <td>{profitMargin.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
