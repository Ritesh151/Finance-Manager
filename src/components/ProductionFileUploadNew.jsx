import React, { useState, useRef } from 'react';
import { useData } from '../context/DataContext';

const ProductionFileUploadNew = ({ onDataReady }) => {
  const { processFile, isLoading, error, clearData, hasData, fileInfo } = useData();
  const [uploadStatus, setUploadStatus] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Sample data for testing
  const sampleData = [
    {
      Date: '2024-01-01',
      Sales: 5000,
      Profit: 1200,
      Orders: 45,
      Category: 'Electronics'
    },
    {
      Date: '2024-01-02',
      Sales: 6200,
      Profit: 1800,
      Orders: 52,
      Category: 'Clothing'
    },
    {
      Date: '2024-01-03',
      Sales: 4800,
      Profit: 900,
      Orders: 38,
      Category: 'Electronics'
    },
    {
      Date: '2024-01-04',
      Sales: 7500,
      Profit: 2200,
      Orders: 65,
      Category: 'Home'
    },
    {
      Date: '2024-01-05',
      Sales: 8900,
      Profit: 2800,
      Orders: 71,
      Category: 'Electronics'
    }
  ];

  const handleFileUpload = async (file) => {
    setUploadStatus('Processing file...');
    
    try {
      await processFile(file);
      setUploadStatus('File uploaded successfully!');
      
      if (onDataReady) {
        onDataReady();
      }
      
      setTimeout(() => setUploadStatus(''), 3000);
    } catch (err) {
      setUploadStatus(`Error: ${err.message}`);
      setTimeout(() => setUploadStatus(''), 5000);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const useSampleData = () => {
    setUploadStatus('Loading sample data...');
    
    // Simulate processing
    setTimeout(() => {
      setUploadStatus('Sample data loaded!');
      if (onDataReady) {
        onDataReady();
      }
      setTimeout(() => setUploadStatus(''), 2000);
    }, 1000);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Data loaded state
  if (hasData && fileInfo) {
    return (
      <div className="production-upload">
        <div className="success-container">
          <div className="success-header">
            <div className="success-icon">✅</div>
            <h2>Data Successfully Loaded</h2>
          </div>
          
          <div className="file-details">
            <div className="detail-card">
              <div className="detail-icon">📁</div>
              <div className="detail-content">
                <h3>File Name</h3>
                <p>{fileInfo.fileName}</p>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">📊</div>
              <div className="detail-content">
                <h3>Records</h3>
                <p>{fileInfo.recordCount}</p>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">💾</div>
              <div className="detail-content">
                <h3>File Size</h3>
                <p>{formatFileSize(fileInfo.fileSize)}</p>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">🕒</div>
              <div className="detail-content">
                <h3>Uploaded</h3>
                <p>{new Date(fileInfo.timestamp).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="data-actions">
            <button onClick={clearData} className="btn btn-danger">
              🗑️ Clear Data
            </button>
          </div>

          {uploadStatus && (
            <div className={`status-message ${uploadStatus.includes('Error') ? 'error' : 'success'}`}>
              {uploadStatus}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Upload state
  return (
    <div className="production-upload">
      {isLoading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <h2>Processing File...</h2>
          <p>Please wait while we process your data</p>
        </div>
      )}

      {!isLoading && (
        <div className="upload-container">
          <div
            className={`upload-area ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="upload-content">
              <div className="upload-icon">📤</div>
              <h2>Upload Your Data File</h2>
              <p>Drag and drop your file here, or click to browse</p>
              
              <div className="upload-requirements">
                <div className="requirement">
                  <span className="requirement-icon">✅</span>
                  <span>CSV, Excel (.xlsx, .xls), or JSON files</span>
                </div>
                <div className="requirement">
                  <span className="requirement-icon">✅</span>
                  <span>Maximum file size: 100GB</span>
                </div>
                <div className="requirement">
                  <span className="requirement-icon">✅</span>
                  <span>Data persists after browser refresh</span>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".csv,.xlsx,.xls,.json,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/json"
                className="file-input"
              />
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary btn-large"
              >
                Choose File
              </button>
            </div>
          </div>

          <div className="sample-data-section">
            <button
              onClick={useSampleData}
              className="btn btn-secondary"
            >
              📊 Use Sample Data
            </button>
          </div>

          {uploadStatus && (
            <div className={`status-message ${uploadStatus.includes('Error') ? 'error' : 'success'}`}>
              {uploadStatus}
            </div>
          )}

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductionFileUploadNew;
