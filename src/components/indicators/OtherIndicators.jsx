import React, { useMemo } from 'react';
import { calculateTotalSales, calculateTotalProfit, groupByMonth } from '../../utils/dataProcessor';
import PageLayout from '../PageLayout';

// High Expense Alert Component
const HighExpenseAlert = ({ data }) => {
  const analysis = useMemo(() => {
    if (!data || data.length === 0) {
      return { expenseRatio: 0, status: 'normal' };
    }
    
    const totalSales = calculateTotalSales(data);
    const totalProfit = calculateTotalProfit(data);
    const expenses = totalSales - totalProfit;
    const expenseRatio = totalSales > 0 ? (expenses / totalSales) * 100 : 0;
    
    let status = 'normal';
    if (expenseRatio > 80) status = 'danger';
    else if (expenseRatio > 70) status = 'warning';
    
    return { expenseRatio, status };
  }, [data]);

  return (
    <PageLayout 
      title="High Expense Alert"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'High Expense Alert' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className={`status-${analysis.status}`}>
              {analysis.status === 'danger' ? '🚨 Critical' : analysis.status === 'warning' ? '⚠️ Warning' : '✅ Normal'}
            </span>
          </div>
        </div>
        
        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Expense Ratio</h3>
            <p className="metric-value">{analysis.expenseRatio.toFixed(1)}%</p>
          </div>
        </div>
        
        <div className="indicator-insights">
          <h3>Expense Analysis</h3>
          <div className="insights-list">
            <div className={`insight-item ${analysis.status}`}>
              <strong>Status:</strong> {analysis.expenseRatio > 70 ? 'Expenses are high relative to revenue' : 'Expense levels are acceptable'}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

// Salary Cost Alert Component
const SalaryCostAlert = ({ data }) => {
  return (
    <PageLayout 
      title="Salary Cost Alert"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Salary Cost Alert' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="status-normal">💼 Normal</span>
          </div>
        </div>
        
        <div className="indicator-insights">
          <h3>Salary Analysis</h3>
          <div className="insights-list">
            <div className="insight-item">
              <strong>Salary Analysis:</strong> Salary cost monitoring requires additional data on employee compensation.
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

// Expense Spike Detection Component
const ExpenseSpikeDetection = ({ data }) => {
  const analysis = useMemo(() => {
    if (!data || data.length === 0) {
      return { spikes: [], status: 'normal' };
    }
    
    const monthlyData = groupByMonth(data);
    const expenses = monthlyData.map(m => ({
      month: m.month,
      expenses: m.sales - m.profit
    }));
    
    const avgExpense = expenses.reduce((sum, e) => sum + e.expenses, 0) / expenses.length;
    const threshold = avgExpense * 1.5; // 50% above average
    
    const spikes = expenses.filter(e => e.expenses > threshold);
    
    return { spikes, status: spikes.length > 0 ? 'warning' : 'normal' };
  }, [data]);

  return (
    <PageLayout 
      title="Expense Spike Detection"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Expense Spike Detection' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className={`status-${analysis.status}`}>
              {analysis.spikes.length > 0 ? `📊 ${analysis.spikes.length} Spikes` : '✅ No Spikes'}
            </span>
          </div>
        </div>
        
        <div className="indicator-insights">
          <h3>Spike Analysis</h3>
          <div className="insights-list">
            {analysis.spikes.length > 0 ? (
              <div className="insight-item warning">
                <strong>Spikes Detected:</strong> {analysis.spikes.length} months with unusually high expenses identified.
              </div>
            ) : (
              <div className="insight-item good">
                <strong>No Spikes:</strong> Expense patterns appear normal and consistent.
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

// Best Revenue Month Component
const BestRevenueMonth = ({ data }) => {
  const analysis = useMemo(() => {
    if (!data || data.length === 0) {
      return { bestMonth: null, revenue: 0 };
    }
    
    const monthlyData = groupByMonth(data);
    const bestMonth = monthlyData.reduce((best, current) => 
      current.sales > best.sales ? current : best
    );
    
    return { bestMonth, revenue: bestMonth.sales };
  }, [data]);

  return (
    <PageLayout 
      title="Best Revenue Month"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Best Revenue Month' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="status-good">🏆 Peak Performance</span>
          </div>
        </div>
        
        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Best Month</h3>
            <p className="metric-value">
              {analysis.bestMonth ? new Date(analysis.bestMonth.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Revenue</h3>
            <p className="metric-value">₹{analysis.revenue.toLocaleString('en-IN')}</p>
          </div>
        </div>
        
        <div className="indicator-insights">
          <h3>Performance Analysis</h3>
          <div className="insights-list">
            <div className="insight-item good">
              <strong>Peak Performance:</strong> {analysis.bestMonth ? `${new Date(analysis.bestMonth.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} was your best month` : 'No data available'}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

// Worst Expense Month Component
const WorstExpenseMonth = ({ data }) => {
  const analysis = useMemo(() => {
    if (!data || data.length === 0) {
      return { worstMonth: null, expenses: 0 };
    }
    
    const monthlyData = groupByMonth(data);
    const expenses = monthlyData.map(m => ({
      month: m.month,
      expenses: m.sales - m.profit
    }));
    
    const worstMonth = expenses.reduce((worst, current) => 
      current.expenses > worst.expenses ? current : worst
    );
    
    return { worstMonth, expenses: worstMonth.expenses };
  }, [data]);

  return (
    <PageLayout 
      title="Worst Expense Month"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Worst Expense Month' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="status-warning">📉 High Expenses</span>
          </div>
        </div>
        
        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Worst Month</h3>
            <p className="metric-value">
              {analysis.worstMonth ? new Date(analysis.worstMonth.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Expenses</h3>
            <p className="metric-value">₹{analysis.expenses.toLocaleString('en-IN')}</p>
          </div>
        </div>
        
        <div className="indicator-insights">
          <h3>Expense Analysis</h3>
          <div className="insights-list">
            <div className="insight-item warning">
              <strong>Highest Expenses:</strong> {analysis.worstMonth ? `${new Date(analysis.worstMonth.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} had the highest expenses` : 'No data available'}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

// Financial Summary Component
const FinancialSummary = ({ data }) => {
  const summary = useMemo(() => {
    if (!data || data.length === 0) {
      return { totalSales: 0, totalProfit: 0, margin: 0, records: 0 };
    }
    
    const totalSales = calculateTotalSales(data);
    const totalProfit = calculateTotalProfit(data);
    const margin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
    
    return { totalSales, totalProfit, margin, records: data.length };
  }, [data]);

  return (
    <PageLayout 
      title="Financial Summary"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Financial Summary' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="status-normal">📋 Auto-Generated</span>
          </div>
        </div>
        
        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Total Sales</h3>
            <p className="metric-value">₹{summary.totalSales.toLocaleString('en-IN')}</p>
          </div>
          
          <div className="metric-card">
            <h3>Total Profit</h3>
            <p className="metric-value">₹{summary.totalProfit.toLocaleString('en-IN')}</p>
          </div>
          
          <div className="metric-card">
            <h3>Profit Margin</h3>
            <p className="metric-value">{summary.margin.toFixed(1)}%</p>
          </div>
          
          <div className="metric-card">
            <h3>Total Records</h3>
            <p className="metric-value">{summary.records.toLocaleString('en-IN')}</p>
          </div>
        </div>
        
        <div className="indicator-insights">
          <h3>Executive Summary</h3>
          <div className="insights-list">
            <div className="insight-item">
              <strong>Performance Overview:</strong> Your business generated ₹{summary.totalSales.toLocaleString('en-IN')} in total sales with a profit margin of {summary.margin.toFixed(1)}%.
            </div>
            <div className="insight-item">
              <strong>Profitability:</strong> Total profit of ₹{summary.totalProfit.toLocaleString('en-IN')} indicates {summary.margin > 10 ? 'healthy' : 'moderate'} profitability.
            </div>
            <div className="insight-item">
              <strong>Data Coverage:</strong> Analysis based on {summary.records} transactions providing comprehensive insights.
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

// Export all components
export {
  HighExpenseAlert,
  SalaryCostAlert,
  ExpenseSpikeDetection,
  BestRevenueMonth,
  WorstExpenseMonth,
  FinancialSummary
};
