import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calculateProfitMargin, groupByMonth } from '../../utils/dataProcessor';
import PageLayout from '../PageLayout';

const ProfitMarginWarning = ({ data }) => {
  const analysis = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        currentMargin: 0,
        monthlyData: [],
        warningMonths: [],
        status: 'normal',
        trend: 'stable'
      };
    }

    const monthlyData = groupByMonth(data).map(month => ({
      month: new Date(month.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      profit: month.profit,
      sales: month.sales,
      margin: month.sales > 0 ? (month.profit / month.sales) * 100 : 0
    }));

    const currentMargin = calculateProfitMargin(data);
    const warningMonths = monthlyData.filter(m => m.margin < 10);
    
    // Calculate trend
    const recentMonths = monthlyData.slice(-3);
    const olderMonths = monthlyData.slice(-6, -3);
    const recentAvg = recentMonths.reduce((sum, m) => sum + m.margin, 0) / recentMonths.length;
    const olderAvg = olderMonths.length > 0 ? olderMonths.reduce((sum, m) => sum + m.margin, 0) / olderMonths.length : recentAvg;
    
    let status = 'good';
    let trend = 'stable';
    
    if (currentMargin < 5) {
      status = 'danger';
    } else if (currentMargin < 10) {
      status = 'warning';
    }
    
    if (recentAvg < olderAvg - 2) {
      trend = 'declining';
    } else if (recentAvg > olderAvg + 2) {
      trend = 'improving';
    }

    return {
      currentMargin,
      monthlyData,
      warningMonths,
      status,
      trend
    };
  }, [data]);

  const formatPercentage = (value) => `${value.toFixed(1)}%`;

  const getStatusColor = (status) => {
    switch (status) {
      case 'good': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'danger': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'good': return 'Profit margin is healthy (≥10%)';
      case 'warning': return 'Profit margin needs attention (<10%)';
      case 'danger': return 'Profit margin is critical (<5%)';
      default: return 'Analyzing profit margin...';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return '📈';
      case 'declining': return '📉';
      default: return '➡️';
    }
  };

  return (
    <PageLayout 
      title="Profit Margin Warning"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Profit Margin Warning' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="status-icon" style={{ color: getStatusColor(analysis.status) }}>
              {analysis.status === 'danger' ? '🚨' : analysis.status === 'warning' ? '⚠️' : '✅'}
            </span>
            <span className="status-text" style={{ color: getStatusColor(analysis.status) }}>
              {getStatusMessage(analysis.status)}
            </span>
          </div>
        </div>

        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Current Margin</h3>
            <p className="metric-value" style={{ color: getStatusColor(analysis.status) }}>
              {formatPercentage(analysis.currentMargin)}
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Trend</h3>
            <p className="metric-value">
              {getTrendIcon(analysis.trend)} {analysis.trend}
            </p>
          </div>
          
          <div className="metric-card">
            <h3>Warning Months</h3>
            <p className="metric-value">
              {analysis.warningMonths.length} / {analysis.monthlyData.length}
            </p>
          </div>
        </div>

        <div className="indicator-chart">
          <h3>Profit Margin Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analysis.monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                formatter={(value) => [formatPercentage(value), 'Margin']}
                labelStyle={{ color: '#333' }}
              />
              <ReferenceLine y={10} stroke="#f59e0b" strokeDasharray="5 5" label="Warning Threshold" />
              <ReferenceLine y={5} stroke="#ef4444" strokeDasharray="5 5" label="Critical Threshold" />
              <Line 
                type="monotone" 
                dataKey="margin" 
                stroke={getStatusColor(analysis.status)}
                strokeWidth={2}
                dot={{ fill: getStatusColor(analysis.status), r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="indicator-insights">
          <h3>Insights & Recommendations</h3>
          <div className="insights-list">
            {analysis.status === 'danger' && (
              <>
                <div className="insight-item danger">
                  <strong>Immediate Action Required:</strong> Your profit margin is below 5%, which is critical for business sustainability.
                </div>
                <div className="insight-item">
                  <strong>Recommendation:</strong> Review all expenses and consider price adjustments or cost-cutting measures.
                </div>
              </>
            )}
            
            {analysis.status === 'warning' && (
              <>
                <div className="insight-item warning">
                  <strong>Attention Needed:</strong> Your profit margin is below the recommended 10% threshold.
                </div>
                <div className="insight-item">
                  <strong>Recommendation:</strong> Analyze cost structure and explore efficiency improvements.
                </div>
              </>
            )}
            
            {analysis.status === 'good' && (
              <div className="insight-item good">
                <strong>Excellent:</strong> Your profit margin is healthy and above the recommended threshold.
              </div>
            )}
            
            {analysis.trend === 'declining' && (
              <div className="insight-item warning">
                <strong>Trend Alert:</strong> Profit margin has been declining recently. Investigate the cause.
              </div>
            )}
            
            {analysis.trend === 'improving' && (
              <div className="insight-item good">
                <strong>Positive Trend:</strong> Profit margin is improving. Keep up the good work!
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ProfitMarginWarning;
