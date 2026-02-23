// Storage management utilities
const STORAGE_KEY = 'sales_dashboard_file_data';
const STORAGE_VERSION = '1.0.0';
const MAX_STORAGE_SIZE = 200 * 1024 * 1024 * 1024; // 200GB

export class StorageManager {
  constructor() {
    this.key = STORAGE_KEY;
    this.version = STORAGE_VERSION;
  }

  // Check if localStorage is available
  static isLocalStorageAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Get storage usage
  static getStorageUsage() {
    if (!this.isLocalStorageAvailable()) {
      return { available: false, error: 'localStorage not available' };
    }

    try {
      let totalSize = 0;
      let itemCount = 0;

      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length + key.length;
          itemCount++;
        }
      }

      const maxSize = 200 * 1024 * 1024 * 1024; // 200GB typical localStorage limit
      const usagePercentage = (totalSize / maxSize) * 100;

      return {
        available: true,
        totalSize,
        maxSize,
        usagePercentage,
        itemCount,
        remainingSpace: maxSize - totalSize
      };
    } catch (e) {
      return { available: false, error: e.message };
    }
  }

  // Save data with metadata
  save(data) {
    if (!StorageManager.isLocalStorageAvailable()) {
      throw new Error('localStorage is not available');
    }

    try {
      const storageData = {
        version: this.version,
        timestamp: new Date().toISOString(),
        data: data,
        checksum: this.calculateChecksum(data)
      };

      const serialized = JSON.stringify(storageData);
      
      // Check storage space
      const usage = StorageManager.getStorageUsage();
      if (usage.available && usage.totalSize + serialized.length > usage.maxSize) {
        throw new Error('Insufficient storage space');
      }

      localStorage.setItem(this.key, serialized);
      return true;
    } catch (e) {
      console.error('Storage save error:', e);
      throw e;
    }
  }

  // Load data with validation
  load() {
    if (!StorageManager.isLocalStorageAvailable()) {
      return null;
    }

    try {
      const stored = localStorage.getItem(this.key);
      if (!stored) {
        return null;
      }

      const storageData = JSON.parse(stored);

      // Validate structure
      if (!this.validateStorageData(storageData)) {
        console.warn('Invalid storage data structure');
        this.clear();
        return null;
      }

      // Verify checksum
      if (storageData.checksum !== this.calculateChecksum(storageData.data)) {
        console.warn('Data corruption detected');
        this.clear();
        return null;
      }

      return storageData.data;
    } catch (e) {
      console.error('Storage load error:', e);
      this.clear();
      return null;
    }
  }

  // Update data immutably
  update(updates) {
    const currentData = this.load();
    if (!currentData) {
      throw new Error('No data to update');
    }

    const updatedData = {
      ...currentData,
      ...updates,
      lastModified: new Date().toISOString()
    };

    this.save(updatedData);
    return updatedData;
  }

  // Clear storage
  clear() {
    if (!StorageManager.isLocalStorageAvailable()) {
      return false;
    }

    try {
      localStorage.removeItem(this.key);
      return true;
    } catch (e) {
      console.error('Storage clear error:', e);
      return false;
    }
  }

  // Check if data exists
  exists() {
    if (!StorageManager.isLocalStorageAvailable()) {
      return false;
    }

    return localStorage.getItem(this.key) !== null;
  }

  // Get data metadata
  getMetadata() {
    if (!StorageManager.isLocalStorageAvailable()) {
      return null;
    }

    try {
      const stored = localStorage.getItem(this.key);
      if (!stored) {
        return null;
      }

      const storageData = JSON.parse(stored);
      return {
        version: storageData.version,
        timestamp: storageData.timestamp,
        size: stored.length,
        hasData: !!storageData.data
      };
    } catch (e) {
      console.error('Metadata retrieval error:', e);
      return null;
    }
  }

  // Validate storage data structure
  validateStorageData(storageData) {
    return (
      storageData &&
      typeof storageData === 'object' &&
      storageData.version &&
      storageData.timestamp &&
      storageData.data &&
      typeof storageData.checksum === 'string'
    );
  }

  // Calculate checksum for data integrity
  calculateChecksum(data) {
    const str = JSON.stringify(data);
    let hash = 0;
    
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return hash.toString(36);
  }

  // Export data for backup
  export() {
    const data = this.load();
    if (!data) {
      throw new Error('No data to export');
    }

    return {
      exportDate: new Date().toISOString(),
      version: this.version,
      data: data
    };
  }

  // Import data from backup
  import(backupData) {
    if (!backupData || !backupData.data) {
      throw new Error('Invalid backup data');
    }

    // Validate backup structure
    if (!this.validateStorageData({ 
      version: backupData.version || this.version,
      timestamp: backupData.exportDate,
      data: backupData.data,
      checksum: this.calculateChecksum(backupData.data)
    })) {
      throw new Error('Invalid backup structure');
    }

    this.save(backupData.data);
    return true;
  }

  // Get storage statistics
  getStats() {
    const metadata = this.getMetadata();
    const usage = StorageManager.getStorageUsage();

    return {
      hasData: this.exists(),
      metadata,
      storage: usage,
      lastAccessed: metadata ? new Date(metadata.timestamp) : null
    };
  }
}

// Singleton instance
export const storageManager = new StorageManager();

// Migration utilities
export class StorageMigrator {
  static migrate(fromVersion, toVersion) {
    console.log(`Migrating storage from v${fromVersion} to v${toVersion}`);
    
    const currentData = storageManager.load();
    if (!currentData) {
      return false;
    }

    // Add migration logic here when needed
    // For now, just update the version
    const migratedData = {
      ...currentData,
      version: toVersion,
      migratedAt: new Date().toISOString()
    };

    storageManager.save(migratedData);
    return true;
  }

  static checkAndMigrate() {
    const metadata = storageManager.getMetadata();
    if (!metadata) {
      return;
    }

    if (metadata.version !== STORAGE_VERSION) {
      this.migrate(metadata.version, STORAGE_VERSION);
    }
  }
}
