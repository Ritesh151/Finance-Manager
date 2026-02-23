import React, { useRef, useState } from 'react';
import DataManager from './DataManager';
import './ProductionFileUpload.css';

// Format file size utility
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const ProductionFileUpload = ({ onDataReady }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e, onFileUpload) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0] && onFileUpload) {
      const file = e.dataTransfer.files[0];
      onFileUpload(file);
    }
  };

  const handleFileSelect = (e, onFileUpload) => {
    if (e.target.files && e.target.files[0] && onFileUpload) {
      const file = e.target.files[0];
      onFileUpload(file);
    }
  };

  return (
    <div className="production-file-upload">
      <DataManager onDataReady={onDataReady}>
        {({
          data,
          isLoading,
          error,
          metadata,
          uploadState,
          onFileUpload,
          onClearData,
          onExportData,
          onImportData,
          onRefreshData
        }) => (
          <div className="upload-container">
            {/* Loading State */}
            {isLoading && (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <h2>Loading Data...</h2>
                <p>Retrieving your saved files</p>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="error-container">
                <div className="error-icon">⚠️</div>
                <h2>Something went wrong</h2>
                <p>{error}</p>
                <button onClick={onRefreshData} className="btn btn-primary">
                  🔄 Try Again
                </button>
              </div>
            )}

            {/* Upload Progress */}
            {uploadState.isUploading && (
              <div className="upload-progress-container">
                <div className="progress-content">
                  <div className="progress-icon">📤</div>
                  <h2>Uploading File</h2>
                  <p>{uploadState.fileName}</p>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${uploadState.progress}%` }}
                    ></div>
                  </div>
                  <p className="progress-text">{uploadState.progress}%</p>
                </div>
              </div>
            )}

            {/* Data Loaded State */}
            {data && !isLoading && !error && !uploadState.isUploading && (
              <div className="data-loaded-container">
                <div className="data-header">
                  <div className="data-icon">📊</div>
                  <div className="data-info">
                    <h2>Data Successfully Loaded</h2>
                    <p>Your file is ready for analysis</p>
                  </div>
                </div>

                <div className="file-details">
                  <div className="detail-card">
                    <div className="detail-icon">📁</div>
                    <div className="detail-content">
                      <h3>File Name</h3>
                      <p>{data.fileName}</p>
                    </div>
                  </div>

                  <div className="detail-card">
                    <div className="detail-icon">📈</div>
                    <div className="detail-content">
                      <h3>Records</h3>
                      <p>{data.recordCount || data.content?.length || 0}</p>
                    </div>
                  </div>

                  <div className="detail-card">
                    <div className="detail-icon">💾</div>
                    <div className="detail-content">
                      <h3>File Size</h3>
                      <p>{formatFileSize(data.fileSize)}</p>
                    </div>
                  </div>

                  <div className="detail-card">
                    <div className="detail-icon">🕒</div>
                    <div className="detail-content">
                      <h3>Uploaded</h3>
                      <p>{new Date(data.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="data-actions">
                  <button onClick={onExportData} className="btn btn-secondary">
                    💾 Export Backup
                  </button>
                  <label className="btn btn-secondary">
                    📁 Import Backup
                    <input
                      type="file"
                      accept=".json"
                      onChange={(e) => e.target.files?.[0] && onImportData(e.target.files[0])}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <button onClick={onClearData} className="btn btn-danger">
                    🗑️ Clear Data
                  </button>
                </div>
              </div>
            )}

            {/* Upload Area (No Data) */}
            {!data && !isLoading && !error && !uploadState.isUploading && (
              <div className="upload-area-container">
                <div
                  className={`upload-area ${dragActive ? 'drag-active' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={(e) => handleDrop(e, onFileUpload)}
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
                      onChange={(e) => handleFileSelect(e, onFileUpload)}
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

                <div className="storage-info">
                  <div className="info-card">
                    <div className="info-icon">💾</div>
                    <div className="info-content">
                      <h3>Persistent Storage</h3>
                      <p>Your data is automatically saved and will persist even after closing the browser.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </DataManager>
    </div>
  );
};

export default ProductionFileUpload;
