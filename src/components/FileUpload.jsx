import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { processFile } from '../utils/dataParser';
import { saveUploadHistory, generateDataPreview } from '../utils/storage';

const FileUpload = ({ onDataLoad, onError }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const requiredColumns = ['Date', 'Sales', 'Profit', 'Category'];

  const processFileHandler = async (file) => {
    setIsProcessing(true);
    
    try {
      const processedData = await processFile(file);
      
      // Save to upload history
      const fileInfo = {
        fileName: file.name,
        fileSize: file.size,
        recordCount: processedData.length,
        totalSales: processedData.reduce((sum, row) => sum + (parseFloat(row.Sales) || 0), 0),
        totalProfit: processedData.reduce((sum, row) => sum + (parseFloat(row.Profit) || 0), 0),
        dataPreview: generateDataPreview(processedData)
      };
      
      saveUploadHistory(fileInfo);
      onDataLoad(processedData);
    } catch (error) {
      onError(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFileHandler(files[0]);
    }
  }, []);

  const handleFileSelect = useCallback((e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      processFileHandler(files[0]);
    }
  }, []);

  return (
    <div className="file-upload-container">
      <div
        className={`file-upload-area ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="upload-content">
          <div className="upload-icon">
            📊
          </div>
          <h3>Upload Sales Data</h3>
          <p>Drag and drop your CSV or Excel file here, or click to browse</p>
          <p className="file-requirements">
            Required columns: {requiredColumns.join(', ')}
          </p>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileSelect}
            disabled={isProcessing}
            className="file-input"
          />
          <button 
            className="upload-button"
            disabled={isProcessing}
            onClick={() => document.querySelector('.file-input').click()}
          >
            {isProcessing ? 'Processing...' : 'Choose File'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
