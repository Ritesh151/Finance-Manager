import React, { useState, useMemo } from 'react';
import KPISection from './KPISection';
import SalesProfitChart from './charts/SalesProfitChart';
import MonthlySalesChart from './charts/MonthlySalesChart';
import CategoryPieChart from './charts/CategoryPieChart';
import ProfitTrendChart from './charts/ProfitTrendChart';
import DateRangeFilter from './DateRangeFilter';
import AggregationToggle from './AggregationToggle';
import { groupByMonth, groupByCategory, aggregateData } from '../utils/dataProcessor';

const Dashboard = ({ data }) => {
  const [filteredData, setFilteredData] = useState(data);
  const [aggregation, setAggregation] = useState('monthly');

  const processedData = useMemo(() => {
    if (!filteredData || filteredData.length === 0) {
      return {
        aggregatedData: [],
        categoryData: [],
        salesProfitData: []
      };
    }

    const aggregatedData = aggregateData(filteredData, aggregation);
    const categoryData = groupByCategory(filteredData);
    
    const salesProfitData = filteredData.map(row => ({
      date: row.Date,
      sales: row.Sales,
      profit: row.Profit
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
      aggregatedData,
      categoryData,
      salesProfitData
    };
  }, [filteredData, aggregation]);

  const handleDateFilterChange = (filtered) => {
    setFilteredData(filtered);
  };

  const handleAggregationChange = (newAggregation) => {
    setAggregation(newAggregation);
  };

  return (
    <div className="dashboard">
      {/* Filters Section */}
      <div className="dashboard-filters">
        <DateRangeFilter data={data} onFilterChange={handleDateFilterChange} />
        <AggregationToggle data={filteredData} onAggregationChange={handleAggregationChange} />
      </div>

      <KPISection data={filteredData} aggregation={aggregation} />
      
      <div className="charts-grid">
        <div className="chart-item full-width">
          <SalesProfitChart data={processedData.salesProfitData} />
        </div>
        
        <div className="chart-item">
          <MonthlySalesChart data={processedData.aggregatedData} />
        </div>
        
        <div className="chart-item">
          <CategoryPieChart data={processedData.categoryData} />
        </div>
        
        <div className="chart-item full-width">
          <ProfitTrendChart data={processedData.salesProfitData} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
