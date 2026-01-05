// Data Storage and Management
class StorageManager {
    constructor() {
        this.dbName = 'FitTrackerDB';
        this.dbVersion = 1;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.migrateData();
    }

    setupEventListeners() {
        // Export data
        const exportBtn = document.getElementById('exportDataBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportAllData());
        }

        // Import data
        const importBtn = document.getElementById('importDataBtn');
        if (importBtn) {
            importBtn.addEventListener('click', () => this.importData());
        }

        // Clear data
        const clearBtn = document.getElementById('clearDataBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearAllData());
        }

        // Auto-save functionality
        this.setupAutoSave();
    }

    // LocalStorage operations with fallback
    getItem(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    }

    setItem(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            if (error.name === 'QuotaExceededError') {
                this.handleStorageQuotaExceeded();
            }
            return false;
        }
    }

    removeItem(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    }

    handleStorageQuotaExceeded() {
        window.fitTrackerApp.showToast('Storage limit reached. Please clear some data or export old data.', 'warning');
        
        // Offer to export and clear old data
        if (confirm('Storage limit reached. Would you like to export and clear old data?')) {
            this.exportAndClearOldData();
        }
    }

    exportAndClearOldData() {
        const oldData = this.getOldData(30); // Get data older than 30 days
        this.exportData(oldData, 'old-fitness-data.json');
        this.clearOldData(30);
        
        window.fitTrackerApp.showToast('Old data exported and cleared', 'success');
    }

    // Data migration from old format
    migrateData() {
        const currentVersion = localStorage.getItem('dataVersion') || '1.0';
        
        if (currentVersion === '1.0') {
            this.migrateFromV1();
            localStorage.setItem('dataVersion', '2.0');
        }
    }

    migrateFromV1() {
        // Migrate from older versions if needed
        console.log('Migrating data from version 1.0 to 2.0');
        
        // Example: Migrate workout categories
        const workouts = this.getItem('workouts', []);
        workouts.forEach(workout => {
            if (!workout.category) {
                workout.category = 'other';
            }
        });
        this.setItem('workouts', workouts);
    }

    // Auto-save functionality
    setupAutoSave() {
        let saveTimeout;
        
        // Listen for data changes
        const originalSetItem = localStorage.setItem;
        localStorage.setItem = function(key, value) {
            originalSetItem.call(this, key, value);
            
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                console.log('Auto-saved data');
                // Could add backup functionality here
            }, 1000);
        };
    }

    // Data export/import functionality
    exportAllData() {
        const data = {
            version: '2.0',
            exportDate: new Date().toISOString(),
            userProfile: this.getItem('userProfile', {}),
            workouts: this.getItem('workouts', []),
            stepsData: this.getItem('stepsData', {}),
            waterData: this.getItem('waterData', {}),
            achievements: this.getItem('achievements', []),
            dashboardWidgets: this.getItem('dashboardWidgets', []),
            theme: this.getItem('theme', 'light'),
            language: this.getItem('language', 'en'),
            lastDailyReset: this.getItem('lastDailyReset', null)
        };
        
        this.exportData(data, 'fittracker-complete-data.json');
        window.fitTrackerApp.showToast('All data exported successfully', 'success');
    }

    exportData(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    this.importDataFromObject(data);
                    window.fitTrackerApp.showToast('Data imported successfully', 'success');
                    
                    // Refresh the app
                    setTimeout(() => {
                        location.reload();
                    }, 1000);
                } catch (error) {
                    console.error('Error importing data:', error);
                    window.fitTrackerApp.showToast('Error importing data. Please check the file format.', 'error');
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    }

    importDataFromObject(data) {
        if (!data.version) {
            throw new Error('Invalid data format: missing version');
        }
        
        // Store all imported data
        Object.keys(data).forEach(key => {
            if (key !== 'version' && key !== 'exportDate') {
                this.setItem(key, data[key]);
            }
        });
        
        // Handle version-specific migrations
        if (data.version !== '2.0') {
            this.migrateImportedData(data.version);
        }
    }

    migrateImportedData(fromVersion) {
        console.log(`Migrating imported data from version ${fromVersion} to 2.0`);
        // Add version-specific migration logic here
    }

    // Data clearing functionality
    clearAllData() {
        if (confirm('Are you sure you want to clear ALL data? This action cannot be undone.')) {
            if (confirm('This will delete all your workouts, progress, and settings. Are you absolutely sure?')) {
                // Create backup first
                const backup = this.getItem('userProfile', {});
                
                // Clear all data
                const keys = [
                    'userProfile', 'workouts', 'stepsData', 'waterData', 
                    'achievements', 'dashboardWidgets', 'theme', 'language',
                    'lastDailyReset'
                ];
                
                keys.forEach(key => this.removeItem(key));
                
                // Reset to defaults
                this.setItem('theme', 'light');
                this.setItem('language', 'en');
                
                window.fitTrackerApp.showToast('All data cleared successfully', 'success');
                
                // Offer to export backup
                if (confirm('Would you like to export your profile data as backup?')) {
                    this.exportData(backup, 'profile-backup.json');
                }
                
                // Reload page
                setTimeout(() => {
                    location.reload();
                }, 1000);
            }
        }
    }

    clearOldData(daysOld) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        const cutoffStr = cutoffDate.toISOString().split('T')[0];
        
        // Clear old workout data
        const workouts = this.getItem('workouts', []);
        const recentWorkouts = workouts.filter(w => w.date >= cutoffStr);
        this.setItem('workouts', recentWorkouts);
        
        // Clear old steps data
        const stepsData = this.getItem('stepsData', {});
        const recentStepsData = {};
        Object.keys(stepsData).forEach(date => {
            if (date >= cutoffStr) {
                recentStepsData[date] = stepsData[date];
            }
        });
        this.setItem('stepsData', recentStepsData);
        
        // Clear old water data
        const waterData = this.getItem('waterData', {});
        const recentWaterData = {};
        Object.keys(waterData).forEach(date => {
            if (date >= cutoffStr) {
                recentWaterData[date] = waterData[date];
            }
        });
        this.setItem('waterData', recentWaterData);
    }

    getOldData(daysOld) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        const cutoffStr = cutoffDate.toISOString().split('T')[0];
        
        const oldData = {
            workouts: [],
            stepsData: {},
            waterData: {}
        };
        
        // Get old workout data
        const workouts = this.getItem('workouts', []);
        oldData.workouts = workouts.filter(w => w.date < cutoffStr);
        
        // Get old steps data
        const stepsData = this.getItem('stepsData', {});
        Object.keys(stepsData).forEach(date => {
            if (date < cutoffStr) {
                oldData.stepsData[date] = stepsData[date];
            }
        });
        
        // Get old water data
        const waterData = this.getItem('waterData', {});
        Object.keys(waterData).forEach(date => {
            if (date < cutoffStr) {
                oldData.waterData[date] = waterData[date];
            }
        });
        
        return oldData;
    }

    // Data backup and recovery
    createBackup() {
        const backup = {
            timestamp: new Date().toISOString(),
            data: {
                userProfile: this.getItem('userProfile', {}),
                workouts: this.getItem('workouts', []),
                stepsData: this.getItem('stepsData', {}),
                waterData: this.getItem('waterData', {}),
                achievements: this.getItem('achievements', [])
            }
        };
        
        const backupKey = `backup_${Date.now()}`;
        this.setItem(backupKey, backup);
        
        // Keep only last 5 backups
        this.cleanupOldBackups();
        
        return backupKey;
    }

    cleanupOldBackups() {
        const backupKeys = Object.keys(localStorage)
            .filter(key => key.startsWith('backup_'))
            .sort()
            .reverse();
        
        // Keep only the last 5 backups
        if (backupKeys.length > 5) {
            const keysToRemove = backupKeys.slice(5);
            keysToRemove.forEach(key => this.removeItem(key));
        }
    }

    restoreFromBackup(backupKey) {
        const backup = this.getItem(backupKey);
        if (!backup) {
            throw new Error('Backup not found');
        }
        
        // Restore data
        Object.keys(backup.data).forEach(key => {
            this.setItem(key, backup.data[key]);
        });
        
        return backup.timestamp;
    }

    getAvailableBackups() {
        return Object.keys(localStorage)
            .filter(key => key.startsWith('backup_'))
            .map(key => {
                const backup = this.getItem(key);
                return {
                    key,
                    timestamp: backup.timestamp,
                    date: new Date(backup.timestamp).toLocaleString()
                };
            })
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    // Data validation and cleanup
    validateData() {
        const issues = [];
        
        // Validate workouts
        const workouts = this.getItem('workouts', []);
        workouts.forEach((workout, index) => {
            if (!workout.id) {
                issues.push(`Workout ${index}: Missing ID`);
            }
            if (!workout.name || !workout.category || !workout.date) {
                issues.push(`Workout ${index}: Missing required fields`);
            }
            if (workout.duration <= 0 || workout.calories <= 0) {
                issues.push(`Workout ${index}: Invalid duration or calories`);
            }
        });
        
        // Validate user profile
        const userProfile = this.getItem('userProfile', {});
        if (userProfile.height && (userProfile.height < 50 || userProfile.height > 250)) {
            issues.push('Profile: Invalid height value');
        }
        if (userProfile.weight && (userProfile.weight < 20 || userProfile.weight > 300)) {
            issues.push('Profile: Invalid weight value');
        }
        if (userProfile.age && (userProfile.age < 1 || userProfile.age > 120)) {
            issues.push('Profile: Invalid age value');
        }
        
        return issues;
    }

    cleanupInvalidData() {
        const issues = this.validateData();
        if (issues.length === 0) {
            window.fitTrackerApp.showToast('No data issues found', 'success');
            return;
        }
        
        if (confirm(`Found ${issues.length} data issues. Would you like to clean them up?`)) {
            // Fix workouts
            let workouts = this.getItem('workouts', []);
            workouts = workouts.filter(workout => {
                return workout.id && workout.name && workout.category && workout.date &&
                       workout.duration > 0 && workout.calories > 0;
            });
            this.setItem('workouts', workouts);
            
            // Fix user profile
            const userProfile = this.getItem('userProfile', {});
            if (userProfile.height && (userProfile.height < 50 || userProfile.height > 250)) {
                delete userProfile.height;
            }
            if (userProfile.weight && (userProfile.weight < 20 || userProfile.weight > 300)) {
                delete userProfile.weight;
            }
            if (userProfile.age && (userProfile.age < 1 || userProfile.age > 120)) {
                delete userProfile.age;
            }
            this.setItem('userProfile', userProfile);
            
            window.fitTrackerApp.showToast('Data cleanup completed', 'success');
        }
    }

    // Utility methods
    getStorageUsage() {
        let totalSize = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                totalSize += localStorage[key].length + key.length;
            }
        }
        return {
            used: totalSize,
            remaining: 5000000 - totalSize, // ~5MB limit
            percentage: (totalSize / 5000000) * 100
        };
    }

    compressData(data) {
        // Simple compression for large datasets
        return JSON.stringify(data).replace(/"([^"]+)":/g, '$1:').replace(/,/g, '|');
    }

    decompressData(compressed) {
        // Decompress data
        return JSON.parse(compressed.replace(/\|/g, ',').replace(/(\w+):/g, '"$1":'));
    }
}        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                totalSize += localStorage[key].length + key.length;
            }
        }
        return {
            used: totalSize,
            remaining: 5000000 - totalSize, // ~5MB limit
            percentage: (totalSize / 5000000) * 100
        };
    }

    compressData(data) {
        // Simple compression for large datasets
        return JSON.stringify(data).replace(/"([^"]+)":/g, '$1:').replace(/,/g, '|');
    }

    decompressData(compressed) {
        // Decompress data
        return JSON.parse(compressed.replace(/\|/g, ',').replace(/(\w+):/g, '"$1":'));
    }
}

// Initialize storage manager
document.addEventListener('DOMContentLoaded', () => {
    if (typeof StorageManager !== 'undefined') {
        window.storageManager = new StorageManager();
    }
});