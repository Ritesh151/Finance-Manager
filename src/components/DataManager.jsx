import React, { useState, useEffect } from 'react';
import { storageManager } from '../utils/storageManager';
import { validateFile, validateFileContent, parseFileContent } from '../utils/fileValidator';
import './DataManager.css';

// Format file size utility
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const DataManager = ({ onDataReady, children }) => {
  const [state, setState] = useState({
    data: null,
    isLoading: true,
    error: null,
    metadata: null
  });

  const [uploadState, setUploadState] = useState({
    isUploading: false,
    progress: 0,
    fileName: null
  });

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // Check storage availability
      const stats = storageManager.getStats();
      
      if (!stats.storage.available) {
        throw new Error('Storage is not available');
      }

      // Load existing data
      const data = storageManager.load();
      const metadata = storageManager.getMetadata();

      setState({
        data,
        isLoading: false,
        error: null,
        metadata
      });

      if (data && onDataReady) {
        onDataReady(data);
      }

    } catch (err) {
      console.error('Data loading error:', err);
      setState({
        data: null,
        isLoading: false,
        error: err.message,
        metadata: null
      });
    }
  };

  const handleFileUpload = async (file) => {
    try {
      // Check file type
      const validation = validateFile(file);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      setUploadState({
        isUploading: true,
        progress: 0,
        fileName: file.name
      });

      // Parse file content
      setUploadState(prev => ({ ...prev, progress: 25 }));
      const content = await parseFileContent(file);

      // Validate content
      setUploadState(prev => ({ ...prev, progress: 50 }));
      const contentValidation = validateFileContent(content, file.name);
      if (!contentValidation.isValid) {
        throw new Error(contentValidation.errors.join(', '));
      }

      // Check for existing data
      setUploadState(prev => ({ ...prev, progress: 75 }));
      if (state.data) {
        const shouldReplace = window.confirm(
          'Data already exists. Do you want to replace it?'
        );
        if (!shouldReplace) {
          setUploadState({ isUploading: false, progress: 0, fileName: null });
          return;
        }
      }

      // Prepare file data
      const fileData = {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        timestamp: new Date().toISOString(),
        content: content,
        recordCount: contentValidation.recordCount,
        lastModified: file.lastModified,
        uploadedAt: new Date().toISOString()
      };

      // Save to storage
      setUploadState(prev => ({ ...prev, progress: 90 }));
      storageManager.save(fileData);

      // Update state
      setUploadState(prev => ({ ...prev, progress: 100 }));
      const metadata = storageManager.getMetadata();

      setState({
        data: fileData,
        isLoading: false,
        error: null,
        metadata
      });

      if (onDataReady) {
        onDataReady(fileData);
      }

      // Reset upload state
      setTimeout(() => {
        setUploadState({ isUploading: false, progress: 0, fileName: null });
      }, 1000);

    } catch (err) {
      console.error('Upload error:', err);
      setState(prev => ({ ...prev, error: err.message }));
      setUploadState({ isUploading: false, progress: 0, fileName: null });
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      try {
        storageManager.clear();
        setState({
          data: null,
          isLoading: false,
          error: null,
          metadata: null
        });

        if (onDataReady) {
          onDataReady(null);
        }
      } catch (err) {
        console.error('Clear data error:', err);
        setState(prev => ({ ...prev, error: err.message }));
      }
    }
  };

  const handleExportData = () => {
    try {
      const exportData = storageManager.export();
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
      setState(prev => ({ ...prev, error: err.message }));
    }
  };

  const handleImportData = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target.result);
        storageManager.import(backupData);
        loadData();
      } catch (err) {
        console.error('Import error:', err);
        setState(prev => ({ ...prev, error: err.message }));
      }
    };
    reader.readAsText(file);
  };

  // Render children with data manager context
  if (children) {
    return children({
      data: state.data,
      isLoading: state.isLoading,
      error: state.error,
      metadata: state.metadata,
      uploadState,
      onFileUpload: handleFileUpload,
      onClearData: handleClearData,
      onExportData: handleExportData,
      onImportData: handleImportData,
      onRefreshData: loadData
    });
  }

  // Default render
  return (
    <div className="data-manager">
      {state.isLoading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading data...</p>
        </div>
      )}

      {state.error && (
        <div className="error-state">
          <h3>⚠️ Error</h3>
          <p>{state.error}</p>
          <button onClick={loadData} className="btn btn-primary">
            🔄 Retry
          </button>
        </div>
      )}

      {uploadState.isUploading && (
        <div className="upload-progress">
          <h3>📤 Uploading: {uploadState.fileName}</h3>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadState.progress}%` }}
            ></div>
          </div>
          <p>{uploadState.progress}%</p>
        </div>
      )}

      {state.data && !state.isLoading && !state.error && (
        <div className="data-info">
          <div className="data-header">
            <h3>📊 Data Loaded</h3>
            <div className="data-actions">
              <button onClick={handleExportData} className="btn btn-secondary">
                💾 Export
              </button>
              <button onClick={handleClearData} className="btn btn-danger">
                🗑️ Clear
              </button>
            </div>
          </div>
          
          <div className="data-details">
            <div className="detail-item">
              <label>File:</label>
              <span>{state.data.fileName}</span>
            </div>
            <div className="detail-item">
              <label>Records:</label>
              <span>{state.data.recordCount || state.data.content?.length || 0}</span>
            </div>
            <div className="detail-item">
              <label>Size:</label>
              <span>{formatFileSize(state.data.fileSize)}</span>
            </div>
            <div className="detail-item">
              <label>Uploaded:</label>
              <span>{new Date(state.data.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {!state.data && !state.isLoading && !state.error && (
        <div className="no-data">
          <h3>📂 No Data</h3>
          <p>Upload a file to get started</p>
        </div>
      )}
    </div>
  );
};

export default DataManager;
