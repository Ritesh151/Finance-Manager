// Data parsing utilities for sales dashboard
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          if (results.data && results.data.length > 0) {
            resolve(results.data);
          } else {
            reject(new Error('No data found in CSV file'));
          }
        } catch (error) {
          reject(new Error('Error parsing CSV data'));
        }
      },
      error: (error) => {
        reject(new Error('Error reading CSV file: ' + error.message));
      }
    });
  });
};

export const parseExcel = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        if (jsonData && jsonData.length > 0) {
          resolve(jsonData);
        } else {
          reject(new Error('No data found in Excel file'));
        }
      } catch (error) {
        reject(new Error('Error processing Excel file'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Error reading Excel file'));
    };
    
    reader.readAsArrayBuffer(file);
  });
};

export const validateSalesData = (data) => {
  if (!data || data.length === 0) {
    return { isValid: false, error: 'No data provided' };
  }

  const requiredColumns = ['date', 'sales', 'profit', 'category'];
  const firstRow = data[0];
  const columns = Object.keys(firstRow).map(col => col.toLowerCase().trim());
  
  const missingColumns = requiredColumns.filter(requiredCol => 
    !columns.some(col => col.includes(requiredCol.toLowerCase()))
  );

  if (missingColumns.length > 0) {
    return { 
      isValid: false, 
      error: `Missing required columns: ${missingColumns.join(', ')}` 
    };
  }

  // Check if data has valid numeric values
  const invalidRows = data.filter(row => {
    const salesValue = parseFloat(row[Object.keys(row).find(k => k.toLowerCase().includes('sales'))]);
    const profitValue = parseFloat(row[Object.keys(row).find(k => k.toLowerCase().includes('profit'))]);
    return isNaN(salesValue) || isNaN(profitValue);
  });

  if (invalidRows.length > 0) {
    return { 
      isValid: false, 
      error: `${invalidRows.length} rows contain invalid numeric values` 
    };
  }

  return { isValid: true, error: null };
};

export const normalizeData = (data) => {
  return data.map(row => {
    const normalized = {};
    
    Object.keys(row).forEach(key => {
      const lowerKey = key.toLowerCase().trim();
      
      if (lowerKey.includes('date')) {
        normalized.Date = row[key];
      } else if (lowerKey.includes('sales')) {
        normalized.Sales = parseFloat(row[key]) || 0;
      } else if (lowerKey.includes('profit')) {
        normalized.Profit = parseFloat(row[key]) || 0;
      } else if (lowerKey.includes('category')) {
        normalized.Category = row[key];
      } else {
        normalized[key] = row[key];
      }
    });
    
    return normalized;
  }).filter(row => row.Date && !isNaN(row.Sales) && !isNaN(row.Profit));
};

export const processFile = async (file) => {
  const fileExtension = file.name.split('.').pop().toLowerCase();
  
  try {
    let data;
    
    if (fileExtension === 'csv') {
      data = await parseCSV(file);
    } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      data = await parseExcel(file);
    } else {
      throw new Error('Unsupported file format. Please upload CSV or Excel files.');
    }

    const validation = validateSalesData(data);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    const normalizedData = normalizeData(data);
    
    if (normalizedData.length === 0) {
      throw new Error('No valid data found after processing');
    }

    return normalizedData;
  } catch (error) {
    throw error;
  }
};
