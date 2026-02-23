import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'sales_dashboard_file_data';
const MAX_STORAGE_SIZE = 200 * 1024 * 1024 * 1024; // 200GB limit

export const usePersistentState = (initialValue = null) => {
  const [state, setState] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        
        // Validate stored data structure
        if (validateStoredData(parsedData)) {
          setState(parsedData);
        } else {
          // Clear corrupted data
          localStorage.removeItem(STORAGE_KEY);
          setError('Previous data was corrupted and has been cleared');
        }
      }
    } catch (err) {
      console.error('Error loading stored data:', err);
      setError('Failed to load previous data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Validate stored data structure
  const validateStoredData = (data) => {
    return (
      data &&
      typeof data === 'object' &&
      data.fileName &&
      data.fileSize &&
      data.fileType &&
      data.timestamp &&
      Array.isArray(data.content)
    );
  };

  // Check storage size
  const checkStorageSize = useCallback((data) => {
    const dataSize = JSON.stringify(data).length;
    if (dataSize > MAX_STORAGE_SIZE) {
      throw new Error(`File too large. Maximum size is ${MAX_STORAGE_SIZE / (1024 * 1024 * 1024)}GB`);
    }
  }, []);

  // Save data to localStorage
  const saveToStorage = useCallback((data) => {
    try {
      checkStorageSize(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Error saving to storage:', err);
      setError(err.message);
      return false;
    }
  }, [checkStorageSize]);

  // Upload new file
  const uploadFile = useCallback((file) => {
    return new Promise((resolve, reject) => {
      // Validate file
      if (!file) {
        reject(new Error('No file provided'));
        return;
      }

      // Check file type (CSV, Excel, JSON)
      const allowedTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/json'
      ];

      if (!allowedTypes.includes(file.type) && !file.name.match(/\.(csv|xlsx|xls|json)$/i)) {
        reject(new Error('Invalid file type. Please upload CSV, Excel, or JSON files'));
        return;
      }

      // Check file size (100GB limit per file)
      const maxFileSize = 100 * 1024 * 1024 * 1024;
      if (file.size > maxFileSize) {
        reject(new Error(`File too large. Maximum size is ${maxFileSize / (1024 * 1024 * 1024)}GB`));
        return;
      }

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const content = e.target.result;
          let parsedContent;

          // Parse based on file type
          if (file.type === 'application/json' || file.name.endsWith('.json')) {
            try {
              parsedContent = JSON.parse(content);
            } catch (jsonErr) {
              reject(new Error('Invalid JSON format'));
              return;
            }
          } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
            // Simple CSV parsing
            try {
              const lines = content.split('\n').filter(line => line.trim());
              if (lines.length === 0) {
                reject(new Error('CSV file is empty'));
                return;
              }
              
              const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
              parsedContent = lines.slice(1).map(line => {
                const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
                const obj = {};
                headers.forEach((header, index) => {
                  obj[header] = values[index] || '';
                });
                return obj;
              });
            } catch (csvErr) {
              reject(new Error('Failed to parse CSV file'));
              return;
            }
          } else {
            // For Excel files, create a simple structure
            parsedContent = [{
              fileName: file.name,
              fileSize: file.size,
              fileType: file.type,
              content: content.substring(0, 1000), // First 1000 chars as preview
              uploadedAt: new Date().toISOString()
            }];
          }

          // Ensure we have an array
          if (!Array.isArray(parsedContent)) {
            parsedContent = [parsedContent];
          }

          const fileData = {
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            timestamp: new Date().toISOString(),
            content: parsedContent,
            lastModified: file.lastModified
          };

          // Check if data already exists
          const existingData = localStorage.getItem(STORAGE_KEY);
          if (existingData) {
            const shouldOverwrite = window.confirm(
              'Data already exists. Do you want to overwrite it?'
            );
            if (!shouldOverwrite) {
              reject(new Error('Upload cancelled by user'));
              return;
            }
          }

          // Save to storage
          if (saveToStorage(fileData)) {
            setState(fileData);
            setError(null);
            resolve(fileData);
          } else {
            reject(new Error('Failed to save file data'));
          }
        } catch (err) {
          console.error('Error processing file:', err);
          reject(new Error('Failed to process file content'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      // Use readAsText for now, but for very large files, you might want chunked reading
      reader.readAsText(file);
    });
  }, [saveToStorage]);

  // Start editing
  const startEdit = useCallback(() => {
    setEditData({ ...state });
    setIsEditing(true);
  }, [state]);

  // Cancel editing
  const cancelEdit = useCallback(() => {
    setEditData(null);
    setIsEditing(false);
    setError(null);
  }, []);

  // Save edited data
  const saveEdit = useCallback(() => {
    if (!editData) return;

    // Validate edited data
    if (!validateStoredData(editData)) {
      setError('Invalid data structure');
      return;
    }

    // Update timestamp
    editData.timestamp = new Date().toISOString();

    // Save to storage
    if (saveToStorage(editData)) {
      setState(editData);
      setEditData(null);
      setIsEditing(false);
      setError(null);
    }
  }, [editData, saveToStorage]);

  // Update edit data
  const updateEditData = useCallback((updates) => {
    setEditData(prev => ({ ...prev, ...updates }));
  }, []);

  // Clear all data
  const clearData = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all data?')) {
      localStorage.removeItem(STORAGE_KEY);
      setState(null);
      setEditData(null);
      setIsEditing(false);
      setError(null);
    }
  }, []);

  return {
    state,
    isLoading,
    error,
    isEditing,
    editData,
    uploadFile,
    startEdit,
    cancelEdit,
    saveEdit,
    updateEditData,
    clearData,
    hasData: state !== null
  };
};
