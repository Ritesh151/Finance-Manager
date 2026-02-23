import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MonthlySalesChart = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    return data.map(item => {
      let label;
      if (item.period) {
        // Handle quarterly and yearly data
        if (item.period.includes('Q')) {
          label = item.period; // e.g., "2023-Q1"
        } else if (item.period.length === 4) {
          label = item.period; // e.g., "2023"
        } else {
          label = new Date(item.period + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        }
      } else {
        // Handle monthly data
        label = new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }
      
      return {
        period: label,
        sales: parseFloat(item.sales) || 0
      };
    }).sort((a, b) => a.period.localeCompare(b.period));
  }, [data]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="chart-container">
      <h3>Sales by Period</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="period" 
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
            formatter={(value) => [formatCurrency(value), 'Sales']}
            labelStyle={{ color: '#333' }}
          />
          <Bar 
            dataKey="sales" 
            fill="#3b82f6"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlySalesChart;
