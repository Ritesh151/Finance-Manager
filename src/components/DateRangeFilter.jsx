import React, { useState, useEffect } from 'react';
import { getUserPreferences, saveUserPreferences } from '../utils/storage';

const DateRangeFilter = ({ data, onFilterChange }) => {
  const [selectedRange, setSelectedRange] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    const prefs = getUserPreferences();
    setSelectedRange(prefs.dateRange || 'all');
  }, []);

  const getDateRangeOptions = () => {
    if (!data || data.length === 0) {
      return [
        { value: 'all', label: 'All Data' },
        { value: 'last7', label: 'Last 7 Days' },
        { value: 'last30', label: 'Last 30 Days' },
        { value: 'last90', label: 'Last 90 Days' },
        { value: 'thisMonth', label: 'This Month' },
        { value: 'lastMonth', label: 'Last Month' },
        { value: 'thisYear', label: 'This Year' },
        { value: 'custom', label: 'Custom Range' }
      ];
    }

    const dates = data.map(row => new Date(row.Date || row.date)).filter(date => !isNaN(date.getTime()));
    if (dates.length === 0) {
      return [{ value: 'all', label: 'All Data' }];
    }

    const minDate = new Date(Math.min(...dates));
    const maxDate = new Date(Math.max(...dates));
    const today = new Date();

    return [
      { value: 'all', label: `All Data (${minDate.toLocaleDateString()} - ${maxDate.toLocaleDateString()})` },
      { value: 'last7', label: 'Last 7 Days' },
      { value: 'last30', label: 'Last 30 Days' },
      { value: 'last90', label: 'Last 90 Days' },
      { value: 'thisMonth', label: 'This Month' },
      { value: 'lastMonth', label: 'Last Month' },
      { value: 'thisQuarter', label: 'This Quarter' },
      { value: 'lastQuarter', label: 'Last Quarter' },
      { value: 'thisYear', label: 'This Year' },
      { value: 'custom', label: 'Custom Range' }
    ];
  };

  const filterDataByRange = (range, start = null, end = null) => {
    if (!data || data.length === 0) return data;

    if (range === 'all') return data;

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    let startDate, endDate;

    switch (range) {
      case 'last7':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 6);
        startDate.setHours(0, 0, 0, 0);
        break;
      
      case 'last30':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 29);
        startDate.setHours(0, 0, 0, 0);
        break;
      
      case 'last90':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 89);
        startDate.setHours(0, 0, 0, 0);
        break;
      
      case 'thisMonth':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
        break;
      
      case 'lastMonth':
        startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        endDate = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59);
        break;
      
      case 'thisQuarter':
        const quarter = Math.floor(today.getMonth() / 3);
        startDate = new Date(today.getFullYear(), quarter * 3, 1);
        endDate = new Date(today.getFullYear(), quarter * 3 + 3, 0, 23, 59, 59);
        break;
      
      case 'lastQuarter':
        const lastQuarter = Math.floor(today.getMonth() / 3) - 1;
        if (lastQuarter >= 0) {
          startDate = new Date(today.getFullYear(), lastQuarter * 3, 1);
          endDate = new Date(today.getFullYear(), lastQuarter * 3 + 3, 0, 23, 59, 59);
        } else {
          startDate = new Date(today.getFullYear() - 1, 9, 1);
          endDate = new Date(today.getFullYear(), 0, 0, 23, 59, 59);
        }
        break;
      
      case 'thisYear':
        startDate = new Date(today.getFullYear(), 0, 1);
        endDate = new Date(today.getFullYear(), 11, 31, 23, 59, 59);
        break;
      
      case 'custom':
        if (start && end) {
          startDate = new Date(start);
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(end);
          endDate.setHours(23, 59, 59, 999);
        } else {
          return data;
        }
        break;
      
      default:
        return data;
    }

    return data.filter(row => {
      const rowDate = new Date(row.Date || row.date);
      if (isNaN(rowDate.getTime())) return false;
      
      return rowDate >= startDate && rowDate <= (endDate || today);
    });
  };

  const handleRangeChange = (newRange) => {
    setSelectedRange(newRange);
    setShowCustom(newRange === 'custom');
    
    if (newRange !== 'custom') {
      const filteredData = filterDataByRange(newRange);
      onFilterChange(filteredData);
      saveUserPreferences({ dateRange: newRange });
    }
  };

  const handleCustomDateChange = () => {
    if (customStartDate && customEndDate) {
      const filteredData = filterDataByRange('custom', customStartDate, customEndDate);
      onFilterChange(filteredData);
      saveUserPreferences({ 
        dateRange: 'custom',
        customStartDate,
        customEndDate
      });
    }
  };

  const options = getDateRangeOptions();

  return (
    <div className="date-range-filter">
      <div className="filter-header">
        <h4>Date Range</h4>
      </div>
      
      <div className="filter-options">
        <select 
          value={selectedRange} 
          onChange={(e) => handleRangeChange(e.target.value)}
          className="range-select"
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {showCustom && (
        <div className="custom-date-range">
          <div className="date-inputs">
            <div className="date-input-group">
              <label>From:</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                max={customEndDate}
              />
            </div>
            
            <div className="date-input-group">
              <label>To:</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                min={customStartDate}
              />
            </div>
          </div>
          
          <button 
            onClick={handleCustomDateChange}
            disabled={!customStartDate || !customEndDate}
            className="apply-filter-btn"
          >
            Apply Filter
          </button>
        </div>
      )}
    </div>
  );
};

export default DateRangeFilter;
