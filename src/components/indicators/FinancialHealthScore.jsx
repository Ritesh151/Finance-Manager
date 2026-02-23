import React, { useMemo } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts';
import { calculateTotalSales, calculateTotalProfit, calculateProfitMargin, groupByMonth } from '../../utils/dataProcessor';
import PageLayout from '../PageLayout';

const FinancialHealthScore = ({ data }) => {
  const healthScore = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        overallScore: 0,
        grade: 'Risk',
        metrics: {
          profitability: 0,
          growth: 0,
          stability: 0,
          efficiency: 0,
          liquidity: 0
        },
        radarData: [],
        insights: []
      };
    }

    const totalSales = calculateTotalSales(data);
    const totalProfit = calculateTotalProfit(data);
    const profitMargin = calculateProfitMargin(data);
    const monthlyData = groupByMonth(data);

    // Calculate individual metrics (0-100 scale)
    const profitability = Math.min(100, Math.max(0, (profitMargin / 20) * 100)); // 20% = 100 points
    
    // Growth calculation
    if (monthlyData.length >= 2) {
      const recentMonths = monthlyData.slice(-3);
      const olderMonths = monthlyData.slice(-6, -3);
      const recentAvg = recentMonths.reduce((sum, m) => sum + m.sales, 0) / recentMonths.length;
      const olderAvg = olderMonths.length > 0 ? olderMonths.reduce((sum, m) => sum + m.sales, 0) / olderMonths.length : recentAvg;
      const growth = olderAvg > 0 ? Math.min(100, Math.max(0, ((recentAvg - olderAvg) / olderAvg) * 100)) : 50;
    } else {
      var growth = 50;
    }
    
    // Stability (consistency of performance)
    const salesStdDev = Math.sqrt(monthlyData.reduce((sum, m) => {
      const avg = totalSales / monthlyData.length;
      return sum + Math.pow(m.sales - avg, 2);
    }, 0) / monthlyData.length);
    const avgSales = totalSales / monthlyData.length;
    const stability = avgSales > 0 ? Math.max(0, 100 - (salesStdDev / avgSales) * 100) : 0;
    
    // Efficiency (profit margin consistency)
    const margins = monthlyData.map(m => m.sales > 0 ? (m.profit / m.sales) * 100 : 0);
    const avgMargin = margins.reduce((sum, m) => sum + m, 0) / margins.length;
    const marginStdDev = Math.sqrt(margins.reduce((sum, m) => sum + Math.pow(m - avgMargin, 2), 0) / margins.length);
    const efficiency = Math.max(0, 100 - (marginStdDev / Math.max(avgMargin, 1)) * 100);
    
    // Liquidity (simplified - based on profit consistency)
    const profitableMonths = monthlyData.filter(m => m.profit > 0).length;
    const liquidity = (profitableMonths / monthlyData.length) * 100;

    const metrics = {
      profitability,
      growth,
      stability,
      efficiency,
      liquidity
    };

    // Calculate overall score
    const overallScore = Object.values(metrics).reduce((sum, val) => sum + val, 0) / 5;
    
    // Determine grade
    let grade = 'Risk';
    if (overallScore >= 80) grade = 'Good';
    else if (overallScore >= 60) grade = 'Average';
    else if (overallScore >= 40) grade = 'Below Average';

    // Prepare radar data
    const radarData = [
      { metric: 'Profitability', value: metrics.profitability, fullMark: 100 },
      { metric: 'Growth', value: metrics.growth, fullMark: 100 },
      { metric: 'Stability', value: metrics.stability, fullMark: 100 },
      { metric: 'Efficiency', value: metrics.efficiency, fullMark: 100 },
      { metric: 'Liquidity', value: metrics.liquidity, fullMark: 100 }
    ];

    // Generate insights
    const insights = [];
    if (profitability < 50) insights.push({ type: 'warning', text: 'Profitability needs improvement' });
    if (growth < 40) insights.push({ type: 'warning', text: 'Growth is stagnant or declining' });
    if (stability < 60) insights.push({ type: 'info', text: 'Revenue volatility detected' });
    if (efficiency > 80) insights.push({ type: 'success', text: 'Excellent cost efficiency' });
    if (liquidity > 80) insights.push({ type: 'success', text: 'Strong consistent profitability' });

    return {
      overallScore,
      grade,
      metrics,
      radarData,
      insights
    };
  }, [data]);

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'Good': return '#10b981';
      case 'Average': return '#3b82f6';
      case 'Below Average': return '#f59e0b';
      case 'Risk': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getGradeIcon = (grade) => {
    switch (grade) {
      case 'Good': return '💚';
      case 'Average': return '💙';
      case 'Below Average': return '💛';
      case 'Risk': return '❤️';
      default: return '⚪';
    }
  };

  return (
    <PageLayout 
      title="Financial Health Score"
      breadcrumbs={[
        { label: 'Dashboard', link: '/' },
        { label: 'Smart Indicators', link: '/smart-indicators' },
        { label: 'Financial Health Score' }
      ]}
      data={data}
    >
      <div className="indicator-detail">
        <div className="indicator-header">
          <div className="indicator-status">
            <span className="grade-icon" style={{ fontSize: '2rem' }}>
              {getGradeIcon(healthScore.grade)}
            </span>
            <div>
              <div className="grade-text" style={{ color: getGradeColor(healthScore.grade), fontSize: '1.5rem', fontWeight: 'bold' }}>
                {healthScore.grade}
              </div>
              <div className="score-text">
                Score: {healthScore.overallScore.toFixed(1)}/100
              </div>
            </div>
          </div>
        </div>

        <div className="indicator-metrics">
          <div className="metric-card">
            <h3>Profitability</h3>
            <p className="metric-value">{healthScore.metrics.profitability.toFixed(1)}%</p>
          </div>
          
          <div className="metric-card">
            <h3>Growth</h3>
            <p className="metric-value">{healthScore.metrics.growth.toFixed(1)}%</p>
          </div>
          
          <div className="metric-card">
            <h3>Stability</h3>
            <p className="metric-value">{healthScore.metrics.stability.toFixed(1)}%</p>
          </div>
          
          <div className="metric-card">
            <h3>Efficiency</h3>
            <p className="metric-value">{healthScore.metrics.efficiency.toFixed(1)}%</p>
          </div>
          
          <div className="metric-card">
            <h3>Liquidity</h3>
            <p className="metric-value">{healthScore.metrics.liquidity.toFixed(1)}%</p>
          </div>
        </div>

        <div className="indicator-chart">
          <h3>Financial Health Radar</h3>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={healthScore.radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                tick={{ fontSize: 10 }}
              />
              <Radar 
                name="Financial Health" 
                dataKey="value" 
                stroke={getGradeColor(healthScore.grade)}
                fill={getGradeColor(healthScore.grade)}
                fillOpacity={0.6}
                strokeWidth={2}
              />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="indicator-insights">
          <h3>Health Assessment</h3>
          <div className="insights-list">
            <div className={`insight-item ${healthScore.grade === 'Good' ? 'good' : healthScore.grade === 'Risk' ? 'danger' : 'warning'}`}>
              <strong>Overall Health:</strong> Your business financial health is {healthScore.grade.toLowerCase()} 
              {healthScore.grade === 'Good' ? ' - Keep maintaining current practices!' : 
               healthScore.grade === 'Risk' ? ' - Immediate attention required!' : 
               ' - Room for improvement.'}
            </div>
            
            {healthScore.metrics.profitability < 60 && (
              <div className="insight-item warning">
                <strong>Profitability:</strong> Consider improving profit margins through cost optimization or pricing adjustments.
              </div>
            )}
            
            {healthScore.metrics.growth < 50 && (
              <div className="insight-item warning">
                <strong>Growth:</strong> Focus on growth strategies and market expansion to improve business performance.
              </div>
            )}
            
            {healthScore.metrics.stability > 80 && (
              <div className="insight-item good">
                <strong>Stability:</strong> Excellent revenue consistency provides a solid foundation for growth.
              </div>
            )}
            
            {healthScore.insights.map((insight, index) => (
              <div key={index} className={`insight-item ${insight.type}`}>
                <strong>{insight.text}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default FinancialHealthScore;
