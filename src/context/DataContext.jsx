import React, { createContext, useContext, useState, useEffect } from 'react';

// Create the data context
const DataContext = createContext();

// Custom hook to use the data context
export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

// Data Provider component
export const DataProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('sales_dashboard_data');
    const savedFileInfo = localStorage.getItem('sales_dashboard_file_info');
    
    if (savedData && savedFileInfo) {
      try {
        const parsedData = JSON.parse(savedData);
        const parsedFileInfo = JSON.parse(savedFileInfo);
        setData(parsedData);
        setFileInfo(parsedFileInfo);
      } catch (err) {
        console.error('Failed to load saved data:', err);
        localStorage.removeItem('sales_dashboard_data');
        localStorage.removeItem('sales_dashboard_file_info');
      }
    }
    setIsLoading(false);
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (data.length > 0 && fileInfo) {
      localStorage.setItem('sales_dashboard_data', JSON.stringify(data));
      localStorage.setItem('sales_dashboard_file_info', JSON.stringify(fileInfo));
    }
  }, [data, fileInfo]);

  // Clear data from localStorage and state
  const clearData = () => {
    setData([]);
    setFileInfo(null);
    setError(null);
    localStorage.removeItem('sales_dashboard_data');
    localStorage.removeItem('sales_dashboard_file_info');
  };

  // Parse CSV data
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }

    // Parse headers
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    // Parse data rows
    const parsedData = lines.slice(1).map((line, index) => {
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const obj = {};
      
      headers.forEach((header, headerIndex) => {
        const value = values[headerIndex] || '';
        
        // Try to convert to number
        const numValue = parseFloat(value);
        obj[header] = isNaN(numValue) ? value : numValue;
      });
      
      return obj;
    });

    return parsedData;
  };

  // Process uploaded file
  const processFile = async (file) => {
    setIsLoading(true);
    setError(null);

    try {
      // Validate file type
      const validTypes = ['text/csv', 'application/json', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
      const validExtensions = ['.csv', '.json', '.xlsx', '.xls'];
      
      const isValidType = validTypes.includes(file.type) || 
                        validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

      if (!isValidType) {
        throw new Error('Invalid file type. Please upload CSV, Excel, or JSON files');
      }

      // Check file size (100GB limit)
      const maxSize = 100 * 1024 * 1024 * 1024;
      if (file.size > maxSize) {
        throw new Error(`File too large. Maximum size is ${maxSize / (1024 * 1024 * 1024)}GB`);
      }

      // Read file content
      const text = await file.text();
      let parsedData = [];

      // Parse based on file type
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        try {
          const jsonData = JSON.parse(text);
          parsedData = Array.isArray(jsonData) ? jsonData : [jsonData];
        } catch (jsonErr) {
          throw new Error('Invalid JSON format');
        }
      } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        parsedData = parseCSV(text);
      } else {
        // For Excel files, you'd need a library like xlsx
        // For now, treat as CSV
        try {
          parsedData = parseCSV(text);
        } catch (csvErr) {
          throw new Error('Failed to parse file content');
        }
      }

      // Validate parsed data
      if (!Array.isArray(parsedData) || parsedData.length === 0) {
        throw new Error('No valid data found in file');
      }

      // Check for required fields (Sales, Profit, etc.)
      const hasRequiredFields = parsedData.some(item => 
        (item.Sales !== undefined && item.Sales !== null) ||
        (item.Profit !== undefined && item.Profit !== null) ||
        (item.sales !== undefined && item.sales !== null) ||
        (item.profit !== undefined && item.profit !== null)
      );

      if (!hasRequiredFields) {
        throw new Error('File must contain Sales and/or Profit columns');
      }

      // Update state
      setData(parsedData);
      setFileInfo({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        timestamp: new Date().toISOString(),
        recordCount: parsedData.length
      });

      return parsedData;

    } catch (err) {
      console.error('File processing error:', err);
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    data,
    setData,
    isLoading,
    error,
    fileInfo,
    processFile,
    clearData,
    hasData: data.length > 0
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
