// File validation utilities
export const fileValidationRules = {
  allowedTypes: [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/json'
  ],
  allowedExtensions: ['.csv', '.xlsx', '.xls', '.json'],
  maxFileSize: 100 * 1024 * 1024 * 1024, // 100GB
  maxStorageSize: 200 * 1024 * 1024 * 1024, // 200GB total storage
  maxRecords: 1000000 // Maximum records per file (1 million)
};

export const validateFile = (file) => {
  const errors = [];

  // Check if file exists
  if (!file) {
    errors.push('No file provided');
    return { isValid: false, errors };
  }

  // Check file size
  if (file.size > fileValidationRules.maxFileSize) {
    errors.push(`File size exceeds limit of ${fileValidationRules.maxFileSize / (1024 * 1024 * 1024)}GB`);
  }

  // Check file type
  const isValidType = fileValidationRules.allowedTypes.includes(file.type) ||
    fileValidationRules.allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

  if (!isValidType) {
    errors.push(`Invalid file type. Allowed types: ${fileValidationRules.allowedExtensions.join(', ')}`);
  }

  // Check file name
  if (!file.name || file.name.trim() === '') {
    errors.push('File name is required');
  }

  // Check for special characters in filename
  const invalidChars = /[<>:"/\\|?*]/;
  if (invalidChars.test(file.name)) {
    errors.push('File name contains invalid characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateFileContent = (content, fileName) => {
  const errors = [];

  if (!content) {
    errors.push('File content is empty');
    return { isValid: false, errors };
  }

  // Check if content is array
  if (!Array.isArray(content)) {
    errors.push('File content must be an array of records');
    return { isValid: false, errors };
  }

  // Check record count
  if (content.length > fileValidationRules.maxRecords) {
    errors.push(`Too many records. Maximum allowed: ${fileValidationRules.maxRecords.toLocaleString()}`);
  }

  if (content.length === 0) {
    errors.push('File contains no records');
    return { isValid: false, errors };
  }

  // Validate each record
  const invalidRecords = [];
  content.forEach((record, index) => {
    if (!record || typeof record !== 'object') {
      invalidRecords.push(index);
    }
  });

  if (invalidRecords.length > 0) {
    errors.push(`Invalid records found at positions: ${invalidRecords.slice(0, 10).join(', ')}${invalidRecords.length > 10 ? '...' : ''}`);
  }

  // Check for required fields based on file type
  if (fileName.endsWith('.csv') || fileName.endsWith('.json')) {
    const firstRecord = content[0];
    if (firstRecord && typeof firstRecord === 'object') {
      const requiredFields = ['sales', 'profit', 'orders'];
      const missingFields = requiredFields.filter(field => !(field in firstRecord));
      
      if (missingFields.length > 0) {
        errors.push(`Missing required fields: ${missingFields.join(', ')}`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    recordCount: content.length,
    sampleRecord: content[0]
  };
};

export const parseFileContent = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target.result;
        let parsedContent;

        if (file.type === 'application/json' || file.name.endsWith('.json')) {
          parsedContent = JSON.parse(content);
        } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
          parsedContent = parseCSV(content);
        } else {
          // For Excel files, you'd need a library like xlsx
          // For now, return raw content
          parsedContent = content;
        }

        resolve(parsedContent);
      } catch (err) {
        reject(new Error(`Failed to parse file: ${err.message}`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsText(file);
  });
};

// Simple CSV parser
const parseCSV = (content) => {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) {
    throw new Error('CSV file is empty');
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    const record = {};

    headers.forEach((header, index) => {
      record[header] = values[index] || '';
    });

    records.push(record);
  }

  return records;
};

// Storage utilities
export const checkStorageSpace = (data) => {
  const dataSize = JSON.stringify(data).length;
  const availableSpace = fileValidationRules.maxStorageSize;

  return {
    hasSpace: dataSize <= availableSpace,
    dataSize,
    availableSpace,
    usage: (dataSize / availableSpace) * 100
  };
};

export const clearCorruptedData = () => {
  try {
    localStorage.removeItem('sales_dashboard_file_data');
    return true;
  } catch (err) {
    console.error('Failed to clear corrupted data:', err);
    return false;
  }
};

// Data sanitization
export const sanitizeData = (data) => {
  if (!Array.isArray(data)) {
    return [];
  }

  return data.map(record => {
    if (typeof record !== 'object' || record === null) {
      return {};
    }

    const sanitized = {};
    Object.keys(record).forEach(key => {
      const value = record[key];
      
      // Sanitize string values
      if (typeof value === 'string') {
        sanitized[key] = value.trim();
      }
      // Sanitize numeric values
      else if (typeof value === 'number') {
        sanitized[key] = isNaN(value) ? 0 : value;
      }
      // Handle other types
      else {
        sanitized[key] = value;
      }
    });

    return sanitized;
  });
};
