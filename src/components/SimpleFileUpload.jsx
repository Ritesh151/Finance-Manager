import React, { useRef, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import './SimpleFileUpload.css';

const SimpleFileUpload = ({ onDataReady }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  
  const {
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
    hasData
  } = usePersistentState();

  // Handle file upload
  const handleFileUpload = async (file) => {
    try {
      setUploadStatus('Uploading file...');
      const fileData = await uploadFile(file);
      setUploadStatus('File uploaded successfully!');
      
      if (onDataReady) {
        onDataReady(fileData.content);
      }
      
      // Clear status after 3 seconds
      setTimeout(() => setUploadStatus(''), 3000);
    } catch (err) {
      setUploadStatus(`Error: ${err.message}`);
      setTimeout(() => setUploadStatus(''), 5000);
    }
  };

  // Handle drag and drop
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

  // Handle file input change
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="simple-upload loading">
        <div className="loading-spinner"></div>
        <h3>Loading previous data...</h3>
        <p>Please wait while we retrieve your files</p>
      </div>
    );
  }

  // Data loaded state
  if (hasData && !isEditing) {
    return (
      <div className="simple-upload data-loaded">
        <div className="success-header">
          <div className="success-icon">✅</div>
          <h3>Data Successfully Loaded</h3>
        </div>
        
        <div className="file-info">
          <div className="info-item">
            <label>File Name:</label>
            <span>{state.fileName}</span>
          </div>
          <div className="info-item">
            <label>File Size:</label>
            <span>{formatFileSize(state.fileSize)}</span>
          </div>
          <div className="info-item">
            <label>Records:</label>
            <span>{state.content?.length || 0}</span>
          </div>
          <div className="info-item">
            <label>Uploaded:</label>
            <span>{new Date(state.timestamp).toLocaleString()}</span>
          </div>
        </div>

        <div className="data-actions">
          <button onClick={startEdit} className="btn btn-secondary">
            ✏️ Edit Info
          </button>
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
    );
  }

  // Edit mode
  if (isEditing && editData) {
    return (
      <div className="simple-upload edit-mode">
        <h3>✏️ Edit File Information</h3>
        
        <div className="edit-form">
          <div className="form-group">
            <label>File Name:</label>
            <input
              type="text"
              value={editData.fileName}
              onChange={(e) => updateEditData({ fileName: e.target.value })}
              className="form-control"
            />
          </div>
          
          <div className="form-group">
            <label>Notes:</label>
            <textarea
              value={editData.notes || ''}
              onChange={(e) => updateEditData({ notes: e.target.value })}
              className="form-control"
              rows="3"
              placeholder="Add notes about this file..."
            />
          </div>
        </div>

        <div className="edit-actions">
          <button onClick={saveEdit} className="btn btn-primary">
            💾 Save Changes
          </button>
          <button onClick={cancelEdit} className="btn btn-secondary">
            ❌ Cancel
          </button>
        </div>
      </div>
    );
  }

  // Upload mode
  return (
    <div className="simple-upload upload-mode">
      <div
        className={`upload-area ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="upload-content">
          <div className="upload-icon">📤</div>
          <h3>Upload Your Data File</h3>
          <p>Drag and drop your file here, or click to browse</p>
          
          <div className="upload-info">
            <div className="info-item">
              <span className="info-icon">✅</span>
              <span>CSV, Excel (.xlsx, .xls), or JSON files</span>
            </div>
            <div className="info-item">
              <span className="info-icon">✅</span>
              <span>Maximum file size: 100GB</span>
            </div>
            <div className="info-item">
              <span className="info-icon">✅</span>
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
  );
};

export default SimpleFileUpload;
