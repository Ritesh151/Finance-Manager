import React, { useRef, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';

const PersistentFileUpload = ({ onDataLoaded }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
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
      setUploadProgress(0);
      const fileData = await uploadFile(file);
      setUploadProgress(100);
      if (onDataLoaded) {
        onDataLoaded(fileData.content);
      }
    } catch (err) {
      console.error('Upload error:', err);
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
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="persistent-upload loading">
        <div className="loading-spinner"></div>
        <p>Loading previous data...</p>
      </div>
    );
  }

  // View mode - display uploaded file info
  if (hasData && !isEditing) {
    return (
      <div className="persistent-upload view-mode">
        <div className="file-info">
          <div className="file-header">
            <h3>📁 Current File</h3>
            <div className="file-actions">
              <button onClick={startEdit} className="btn btn-secondary">
                ✏️ Edit
              </button>
              <button onClick={clearData} className="btn btn-danger">
                🗑️ Clear
              </button>
            </div>
          </div>
          
          <div className="file-details">
            <div className="detail-item">
              <label>Name:</label>
              <span>{state.fileName}</span>
            </div>
            <div className="detail-item">
              <label>Size:</label>
              <span>{formatFileSize(state.fileSize)}</span>
            </div>
            <div className="detail-item">
              <label>Type:</label>
              <span>{state.fileType}</span>
            </div>
            <div className="detail-item">
              <label>Uploaded:</label>
              <span>{formatDate(state.timestamp)}</span>
            </div>
            <div className="detail-item">
              <label>Records:</label>
              <span>{state.content.length} items</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}
      </div>
    );
  }

  // Edit mode
  if (isEditing && editData) {
    return (
      <div className="persistent-upload edit-mode">
        <div className="edit-header">
          <h3>✏️ Edit File Information</h3>
          <div className="edit-actions">
            <button onClick={saveEdit} className="btn btn-primary">
              💾 Save
            </button>
            <button onClick={cancelEdit} className="btn btn-secondary">
              ❌ Cancel
            </button>
          </div>
        </div>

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
            <label>File Type:</label>
            <select
              value={editData.fileType}
              onChange={(e) => updateEditData({ fileType: e.target.value })}
              className="form-control"
            >
              <option value="text/csv">CSV</option>
              <option value="application/json">JSON</option>
              <option value="application/vnd.ms-excel">Excel</option>
            </select>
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

          <div className="form-group">
            <label>Records Count:</label>
            <input
              type="number"
              value={editData.content.length}
              disabled
              className="form-control"
              title="Cannot modify record count in edit mode"
            />
          </div>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}
      </div>
    );
  }

  // Upload mode
  return (
    <div className="persistent-upload upload-mode">
      <div
        className={`upload-area ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="upload-content">
          <div className="upload-icon">📤</div>
          <h3>Upload File</h3>
          <p>Drag and drop your file here, or click to browse</p>
          <p className="upload-hint">
            Supported formats: CSV, Excel (.xlsx, .xls), JSON
          </p>
          <p className="upload-hint">
            Maximum file size: 100GB
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept=".csv,.xlsx,.xls,.json,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/json"
            className="file-input"
          />
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-primary"
          >
            Choose File
          </button>
        </div>
      </div>

      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p>Uploading... {uploadProgress}%</p>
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

export default PersistentFileUpload;
