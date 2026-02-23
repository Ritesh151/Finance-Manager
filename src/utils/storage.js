// Local storage utilities for the sales dashboard

const STORAGE_KEYS = {
  UPLOAD_HISTORY: 'sales_dashboard_upload_history',
  USER_PREFERENCES: 'sales_dashboard_user_preferences',
  DASHBOARD_SETTINGS: 'sales_dashboard_dashboard_settings'
};

// File Upload History Management
export const saveUploadHistory = (fileInfo) => {
  try {
    const history = getUploadHistory();
    const newEntry = {
      id: Date.now().toString(),
      fileName: fileInfo.fileName,
      fileSize: fileInfo.fileSize,
      uploadDate: new Date().toISOString(),
      recordCount: fileInfo.recordCount,
      totalSales: fileInfo.totalSales,
      totalProfit: fileInfo.totalProfit,
      dataPreview: fileInfo.dataPreview || []
    };
    
    // Add to beginning of array and keep only last 10 entries
    history.unshift(newEntry);
    const limitedHistory = history.slice(0, 10);
    
    localStorage.setItem(STORAGE_KEYS.UPLOAD_HISTORY, JSON.stringify(limitedHistory));
    return true;
  } catch (error) {
    console.error('Error saving upload history:', error);
    return false;
  }
};

export const getUploadHistory = () => {
  try {
    const history = localStorage.getItem(STORAGE_KEYS.UPLOAD_HISTORY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Error getting upload history:', error);
    return [];
  }
};

export const clearUploadHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.UPLOAD_HISTORY);
    return true;
  } catch (error) {
    console.error('Error clearing upload history:', error);
    return false;
  }
};

export const deleteHistoryItem = (itemId) => {
  try {
    const history = getUploadHistory();
    const filteredHistory = history.filter(item => item.id !== itemId);
    localStorage.setItem(STORAGE_KEYS.UPLOAD_HISTORY, JSON.stringify(filteredHistory));
    return true;
  } catch (error) {
    console.error('Error deleting history item:', error);
    return false;
  }
};

// User Preferences Management
export const saveUserPreferences = (preferences) => {
  try {
    const currentPrefs = getUserPreferences();
    const updatedPrefs = { ...currentPrefs, ...preferences };
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updatedPrefs));
    return true;
  } catch (error) {
    console.error('Error saving user preferences:', error);
    return false;
  }
};

export const getUserPreferences = () => {
  try {
    const prefs = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return prefs ? JSON.parse(prefs) : {
      aggregation: 'monthly',
      dateRange: 'all',
      currency: 'INR',
      theme: 'light'
    };
  } catch (error) {
    console.error('Error getting user preferences:', error);
    return {
      aggregation: 'monthly',
      dateRange: 'all',
      currency: 'INR',
      theme: 'light'
    };
  }
};

// Dashboard Settings Management
export const saveDashboardSettings = (settings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.DASHBOARD_SETTINGS, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving dashboard settings:', error);
    return false;
  }
};

export const getDashboardSettings = () => {
  try {
    const settings = localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS);
    return settings ? JSON.parse(settings) : {};
  } catch (error) {
    console.error('Error getting dashboard settings:', error);
    return {};
  }
};

// Utility functions
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const generateDataPreview = (data, maxItems = 5) => {
  if (!data || data.length === 0) return [];
  
  return data.slice(0, maxItems).map(row => ({
    date: row.Date || row.date,
    sales: row.Sales || row.sales,
    profit: row.Profit || row.profit,
    category: row.Category || row.category
  }));
};
