// Data processing utilities for sales dashboard

export const calculateTotalSales = (data) => {
  if (!data || data.length === 0) return 0;
  
  return data.reduce((total, row) => {
    const sales = parseFloat(row.Sales) || parseFloat(row.sales) || 0;
    return total + sales;
  }, 0);
};

export const calculateTotalProfit = (data) => {
  if (!data || data.length === 0) return 0;
  
  return data.reduce((total, row) => {
    const profit = parseFloat(row.Profit) || parseFloat(row.profit) || 0;
    return total + profit;
  }, 0);
};

export const calculateTotalOrders = (data) => {
  if (!data || data.length === 0) return 0;
  return data.length;
};

export const calculateAverageOrderValue = (data) => {
  if (!data || data.length === 0) return 0;
  
  const totalSales = calculateTotalSales(data);
  const totalOrders = calculateTotalOrders(data);
  return totalOrders > 0 ? totalSales / totalOrders : 0;
};

export const calculateProfitMargin = (data) => {
  if (!data || data.length === 0) return 0;
  
  const totalSales = calculateTotalSales(data);
  const totalProfit = calculateTotalProfit(data);
  return totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
};

export const groupByMonth = (data) => {
  if (!data || data.length === 0) return [];
  
  const monthlyData = {};
  
  data.forEach(row => {
    const dateStr = row.Date || row.date;
    if (!dateStr) return;
    
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return;
    
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: monthKey,
        sales: 0,
        profit: 0,
        orders: 0
      };
    }
    
    const sales = parseFloat(row.Sales) || parseFloat(row.sales) || 0;
    const profit = parseFloat(row.Profit) || parseFloat(row.profit) || 0;
    
    monthlyData[monthKey].sales += sales;
    monthlyData[monthKey].profit += profit;
    monthlyData[monthKey].orders += 1;
  });
  
  return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
};

export const groupByCategory = (data) => {
  if (!data || data.length === 0) return [];
  
  const categoryData = {};
  
  data.forEach(row => {
    const category = row.Category || row.category || 'Unknown';
    
    if (!categoryData[category]) {
      categoryData[category] = {
        category: category,
        sales: 0,
        profit: 0,
        orders: 0
      };
    }
    
    const sales = parseFloat(row.Sales) || parseFloat(row.sales) || 0;
    const profit = parseFloat(row.Profit) || parseFloat(row.profit) || 0;
    
    categoryData[category].sales += sales;
    categoryData[category].profit += profit;
    categoryData[category].orders += 1;
  });
  
  return Object.values(categoryData).sort((a, b) => b.sales - a.sales);
};

export const prepareSalesProfitData = (data) => {
  if (!data || data.length === 0) return [];
  
  return data.map(row => ({
    date: row.Date || row.date,
    sales: parseFloat(row.Sales) || parseFloat(row.sales) || 0,
    profit: parseFloat(row.Profit) || parseFloat(row.profit) || 0,
    category: row.Category || row.category || 'Unknown'
  })).sort((a, b) => new Date(a.date) - new Date(b.date));
};

export const calculateGrowthRate = (currentValue, previousValue) => {
  if (previousValue === 0) return currentValue > 0 ? 100 : 0;
  return ((currentValue - previousValue) / previousValue) * 100;
};

export const getTopPerformingCategories = (data, limit = 5) => {
  if (!data || data.length === 0) return [];
  
  const categoryData = groupByCategory(data);
  return categoryData.slice(0, limit);
};

export const getMonthlyGrowth = (data) => {
  if (!data || data.length === 0) return [];
  
  const monthlyData = groupByMonth(data);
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
  
  return growthData;
};

export const groupByQuarter = (data) => {
  if (!data || data.length === 0) return [];
  
  const quarterlyData = {};
  
  data.forEach(row => {
    const dateStr = row.Date || row.date;
    if (!dateStr) return;
    
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return;
    
    const year = date.getFullYear();
    const month = date.getMonth();
    const quarter = Math.floor(month / 3) + 1;
    const quarterKey = `${year}-Q${quarter}`;
    
    if (!quarterlyData[quarterKey]) {
      quarterlyData[quarterKey] = {
        period: quarterKey,
        sales: 0,
        profit: 0,
        orders: 0,
        year: year,
        quarter: quarter
      };
    }
    
    const sales = parseFloat(row.Sales) || parseFloat(row.sales) || 0;
    const profit = parseFloat(row.Profit) || parseFloat(row.profit) || 0;
    
    quarterlyData[quarterKey].sales += sales;
    quarterlyData[quarterKey].profit += profit;
    quarterlyData[quarterKey].orders += 1;
  });
  
  return Object.values(quarterlyData).sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.quarter - b.quarter;
  });
};

export const groupByYear = (data) => {
  if (!data || data.length === 0) return [];
  
  const yearlyData = {};
  
  data.forEach(row => {
    const dateStr = row.Date || row.date;
    if (!dateStr) return;
    
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return;
    
    const year = date.getFullYear();
    const yearKey = year.toString();
    
    if (!yearlyData[yearKey]) {
      yearlyData[yearKey] = {
        period: yearKey,
        sales: 0,
        profit: 0,
        orders: 0,
        year: year
      };
    }
    
    const sales = parseFloat(row.Sales) || parseFloat(row.sales) || 0;
    const profit = parseFloat(row.Profit) || parseFloat(row.profit) || 0;
    
    yearlyData[yearKey].sales += sales;
    yearlyData[yearKey].profit += profit;
    yearlyData[yearKey].orders += 1;
  });
  
  return Object.values(yearlyData).sort((a, b) => a.year - b.year);
};

export const aggregateData = (data, aggregation = 'monthly') => {
  switch (aggregation) {
    case 'quarterly':
      return groupByQuarter(data);
    case 'yearly':
      return groupByYear(data);
    case 'monthly':
    default:
      return groupByMonth(data);
  }
};

export const calculateTrend = (currentData, previousData, metric) => {
  if (!currentData || !previousData) return { trend: 0, direction: 'neutral' };
  
  const currentValue = currentData.reduce((sum, item) => sum + (item[metric] || 0), 0);
  const previousValue = previousData.reduce((sum, item) => sum + (item[metric] || 0), 0);
  
  if (previousValue === 0) {
    return { trend: currentValue > 0 ? 100 : 0, direction: currentValue > 0 ? 'up' : 'neutral' };
  }
  
  const change = ((currentValue - previousValue) / previousValue) * 100;
  
  return {
    trend: change,
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral'
  };
};

export const getDataSummary = (data) => {
  if (!data || data.length === 0) {
    return {
      totalSales: 0,
      totalProfit: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      profitMargin: 0,
      uniqueCategories: 0,
      dateRange: { start: null, end: null }
    };
  }
  
  const totalSales = calculateTotalSales(data);
  const totalProfit = calculateTotalProfit(data);
  const totalOrders = calculateTotalOrders(data);
  const averageOrderValue = calculateAverageOrderValue(data);
  const profitMargin = calculateProfitMargin(data);
  
  const categories = new Set();
  const dates = [];
  
  data.forEach(row => {
    categories.add(row.Category || row.category || 'Unknown');
    const dateStr = row.Date || row.date;
    if (dateStr) {
      dates.push(new Date(dateStr));
    }
  });
  
  const validDates = dates.filter(date => !isNaN(date.getTime()));
  const dateRange = validDates.length > 0 ? {
    start: new Date(Math.min(...validDates)),
    end: new Date(Math.max(...validDates))
  } : { start: null, end: null };
  
  return {
    totalSales,
    totalProfit,
    totalOrders,
    averageOrderValue,
    profitMargin,
    uniqueCategories: categories.size,
    dateRange
  };
};
