import React, { useState, useEffect } from 'react';
import { getUploadHistory, deleteHistoryItem, clearUploadHistory, formatFileSize, formatDate } from '../utils/storage';

const FileUploadHistory = ({ onLoadHistoryItem }) => {
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const uploadHistory = getUploadHistory();
    setHistory(uploadHistory);
  };

  const handleDeleteItem = (itemId) => {
    if (window.confirm('Are you sure you want to delete this upload history item?')) {
      deleteHistoryItem(itemId);
      loadHistory();
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all upload history?')) {
      clearUploadHistory();
      loadHistory();
    }
  };

  const handleLoadItem = (item) => {
    if (onLoadHistoryItem) {
      onLoadHistoryItem(item);
    }
  };

  if (history.length === 0) {
    return (
      <div className="upload-history">
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="history-toggle-btn"
        >
          📋 Upload History
        </button>
        
        {showHistory && (
          <div className="history-panel empty">
            <p>No upload history available</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="upload-history">
      <button 
        onClick={() => setShowHistory(!showHistory)}
        className="history-toggle-btn"
      >
        📋 Upload History ({history.length})
      </button>
      
      {showHistory && (
        <div className="history-panel">
          <div className="history-header">
            <h4>Recent Uploads</h4>
            <button 
              onClick={handleClearHistory}
              className="clear-history-btn"
              title="Clear all history"
            >
              🗑️ Clear
            </button>
          </div>
          
          <div className="history-list">
            {history.map((item) => (
              <div key={item.id} className="history-item">
                <div className="item-info">
                  <div className="item-header">
                    <h5 className="item-filename">{item.fileName}</h5>
                    <span className="item-size">{formatFileSize(item.fileSize)}</span>
                  </div>
                  
                  <div className="item-details">
                    <span className="item-date">{formatDate(item.uploadDate)}</span>
                    <span className="item-records">{item.recordCount} records</span>
                  </div>
                  
                  <div className="item-summary">
                    <span className="item-sales">Sales: ₹{(item.totalSales || 0).toLocaleString('en-IN')}</span>
                    <span className="item-profit">Profit: ₹{(item.totalProfit || 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                
                <div className="item-actions">
                  <button 
                    onClick={() => handleLoadItem(item)}
                    className="load-item-btn"
                    title="Load this data"
                  >
                    📊 Load
                  </button>
                  <button 
                    onClick={() => handleDeleteItem(item.id)}
                    className="delete-item-btn"
                    title="Delete from history"
                  >
                    ❌
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploadHistory;
