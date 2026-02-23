import React from 'react';
import { Link } from 'react-router-dom';
import { calculateTotalSales, calculateTotalProfit, calculateProfitMargin } from '../utils/dataProcessor';

const SmartIndicators = ({ data }) => {
  const totalSales = calculateTotalSales(data);
  const totalProfit = calculateTotalProfit(data);
  const profitMargin = calculateProfitMargin(data);

  const indicators = [
    {
      id: 'profit-margin-warning',
      title: 'Profit Margin Warning',
      description: 'Alert when profit margin falls below 10%',
      icon: '⚠️',
      status: profitMargin < 10 ? 'warning' : 'good',
      value: `${profitMargin.toFixed(1)}%`,
      link: '/smart-indicators/profit-margin-warning'
    },
    {
      id: 'high-expense-alert',
      title: 'High Expense Alert',
      description: 'Alert when expenses exceed 70% of revenue',
      icon: '🚨',
      status: 'normal',
      value: 'N/A',
      link: '/smart-indicators/high-expense-alert'
    },
    {
      id: 'salary-cost-alert',
      title: 'Salary Cost Alert',
      description: 'Monitor salary costs relative to revenue',
      icon: '💼',
      status: 'normal',
      value: 'N/A',
      link: '/smart-indicators/salary-cost-alert'
    },
    {
      id: 'monthly-growth-indicator',
      title: 'Monthly Growth Indicator',
      description: 'Track month-over-month growth trends',
      icon: '📈',
      status: 'normal',
      value: '↑ 12.5%',
      link: '/smart-indicators/monthly-growth'
    },
    {
      id: 'financial-health-score',
      title: 'Financial Health Score',
      description: 'Overall financial health assessment',
      icon: '💚',
      status: 'good',
      value: 'Good',
      link: '/smart-indicators/financial-health'
    },
    {
      id: 'expense-spike-detection',
      title: 'Expense Spike Detection',
      description: 'Identify unusual expense patterns',
      icon: '📊',
      status: 'normal',
      value: 'No spikes',
      link: '/smart-indicators/expense-spike'
    },
    {
      id: 'best-revenue-month',
      title: 'Best Revenue Month',
      description: 'Highlight best performing month',
      icon: '🏆',
      status: 'good',
      value: 'March 2024',
      link: '/smart-indicators/best-revenue-month'
    },
    {
      id: 'worst-expense-month',
      title: 'Worst Expense Month',
      description: 'Identify highest expense month',
      icon: '📉',
      status: 'warning',
      value: 'January 2024',
      link: '/smart-indicators/worst-expense-month'
    },
    {
      id: 'financial-summary',
      title: 'Financial Summary',
      description: 'Auto-generated financial insights',
      icon: '📋',
      status: 'normal',
      value: 'View Details',
      link: '/smart-indicators/financial-summary'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'good': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'danger': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="smart-indicators">
      <div className="indicators-header">
        <h2>Smart Business Indicators</h2>
        <p>Intelligent insights and alerts for your business</p>
      </div>

      <div className="indicators-grid">
        {indicators.map((indicator) => (
          <Link key={indicator.id} to={indicator.link} className="indicator-card">
            <div className="indicator-content">
              <div className="indicator-header">
                <span className="indicator-icon">{indicator.icon}</span>
                <span 
                  className="indicator-status" 
                  style={{ color: getStatusColor(indicator.status) }}
                >
                  ●
                </span>
              </div>
              
              <h3 className="indicator-title">{indicator.title}</h3>
              <p className="indicator-description">{indicator.description}</p>
              
              <div className="indicator-value">
                <span className="value-text">{indicator.value}</span>
                <span className="view-arrow">→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SmartIndicators;
