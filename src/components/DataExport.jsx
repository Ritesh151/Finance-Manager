import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { calculateTotalSales, calculateTotalProfit, groupByMonth, groupByCategory } from '../utils/dataProcessor';

const DataExport = ({ data }) => {
  const [exportFormat, setExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const exportToCSV = () => {
    const csvContent = [
      ['Date', 'Sales', 'Profit', 'Category'],
      ...data.map(row => [
        row.Date || row.date,
        row.Sales || row.sales,
        row.Profit || row.profit,
        row.Category || row.category
      ])
    ];

    const csvString = csvContent.map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sales-data-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToExcel = () => {
    const monthlyData = groupByMonth(data);
    const categoryData = groupByCategory(data);
    
    const workbook = XLSX.utils.book_new();
    
    // Create Monthly Sales Sheet
    const monthlySheet = XLSX.utils.json_to_sheet([
      { Month: 'Month', Sales: 'Sales', Profit: 'Profit', Orders: 'Orders' },
      ...monthlyData.map(item => ({
        Month: item.month,
        Sales: item.sales,
        Profit: item.profit,
        Orders: item.orders
      }))
    ]);
    XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Monthly Sales');
    
    // Create Category Sheet
    const categorySheet = XLSX.utils.json_to_sheet([
      { Category: 'Category', Sales: 'Sales', Profit: 'Profit', Orders: 'Orders' },
      ...categoryData.map(item => ({
        Category: item.category,
        Sales: item.sales,
        Profit: item.profit,
        Orders: item.orders
      }))
    ]);
    XLSX.utils.book_append_sheet(workbook, categorySheet, 'Category Breakdown');
    
    // Create Summary Sheet
    const summaryData = [
      { Metric: 'Total Sales', Value: calculateTotalSales(data) },
      { Metric: 'Total Profit', Value: calculateTotalProfit(data) },
      { Metric: 'Total Records', Value: data.length },
      { Metric: 'Average Order Value', Value: calculateTotalSales(data) / data.length }
    ];
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sales-data-${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToPDF = async () => {
    // This would require a PDF library like jsPDF
    // For now, we'll create a simple text summary
    const summary = `
SALES DASHBOARD REPORT
==================

Generated: ${new Date().toLocaleString()}

SUMMARY
=======
Total Sales: ${formatCurrency(calculateTotalSales(data))}
Total Profit: ${formatCurrency(calculateTotalProfit(data))}
Total Records: ${data.length.toLocaleString()}
Average Order Value: ${formatCurrency(calculateTotalSales(data) / data.length)}

MONTHLY BREAKDOWN
${groupByMonth(data).map(m => 
  `${m.month}: ${formatCurrency(m.sales)} sales, ${formatCurrency(m.profit)} profit, ${m.orders} orders`
).join('\n')}

CATEGORY BREAKDOWN
${groupByCategory(data).map(c => 
  `${c.category}: ${formatCurrency(c.sales)} sales, ${formatCurrency(c.profit)} profit, ${c.orders} orders`
).join('\n')}
    `;
    
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sales-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      switch (exportFormat) {
        case 'csv':
          exportToCSV();
          break;
        case 'excel':
          exportToExcel();
          break;
        case 'pdf':
          await exportToPDF();
          break;
        default:
          console.error('Unsupported export format');
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="data-export">
      <div className="export-header">
        <h3>Data Export</h3>
        <p>Export your sales data in various formats</p>
      </div>
      
      <div className="export-options">
        <div className="export-metrics">
          <div className="metric-summary">
            <h4>Current Data Summary</h4>
            <div className="summary-item">
              <span>Total Records:</span>
                <strong>{data.length.toLocaleString()}</strong>
            </div>
            <div className="summary-item">
              <span>Total Sales:</span>
              <strong>{formatCurrency(calculateTotalSales(data))}</strong>
            </div>
            <div className="summary-item">
              <span>Total Profit:</span>
              <strong>{formatCurrency(calculateTotalProfit(data))}</strong>
            </div>
          </div>
        </div>
        
        <div className="export-formats">
          <h4>Export Format:</h4>
          <div className="format-options">
            <label>
              <input
                type="radio"
                value="csv"
                checked={exportFormat === 'csv'}
                onChange={(e) => setExportFormat(e.target.value)}
              />
              <label>CSV</label>
            </label>
            
            <label>
              <input
                type="radio"
                value="excel"
                checked={exportFormat === 'excel'}
                onChange={(e) => setExportFormat(e.target.value)}
              />
              <label>Excel</label>
            </label>
            
            <label>
              <input
                type="radio"
                value="pdf"
                checked={exportFormat === 'pdf'}
                onChange={(e) => setExportFormat(e.target.value)}
              />
              <label>PDF Report</label>
            </label>
          </div>
        </div>
        
        <button 
          onClick={handleExport}
          disabled={isExporting || !data || data.length === 0}
          className="export-button"
        >
          {isExporting ? 'Exporting...' : `Export as ${exportFormat.toUpperCase()}`}
        </button>
      </div>
      
      <div className="export-info">
        <h4>Export Details:</h4>
        <ul>
          <li><strong>CSV:</strong> Comma-separated values for spreadsheet applications</li>
          <li><strong>Excel:</strong> Rich formatting with multiple sheets</li>
          <li><strong>PDF:</strong> Text-based summary report</li>
        </ul>
      </div>
    </div>
  );
};

export default DataExport;
