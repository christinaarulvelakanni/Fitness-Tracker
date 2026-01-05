// FitTracker - Notifications and User Feedback Module

class NotificationManager {
    constructor() {
        this.container = null;
        this.setupContainer();
        this.requestPermission();
    }

    setupContainer() {
        // Create notification container if it doesn't exist
        this.container = document.getElementById('notificationContainer');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'notificationContainer';
            this.container.className = 'fixed top-4 right-4 z-50 space-y-2 max-w-sm';
            document.body.appendChild(this.container);
        }
    }

    async requestPermission() {
        // Request browser notification permission
        if ('Notification' in window && Notification.permission === 'default') {
            try {
                await Notification.requestPermission();
            } catch (error) {
                console.log('Notification permission denied or not supported');
            }
        }
    }

    // Show toast notification
    showToast(message, type = 'info', duration = 3000) {
        const toast = this.createToast(message, type);
        this.container.appendChild(toast);

        // Trigger animation
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);

        // Remove after duration
        setTimeout(() => {
            this.removeToast(toast);
        }, duration);

        // Also show browser notification if permitted
        this.showBrowserNotification(message, type);
    }

    createToast(message, type) {
        const toast = document.createElement('div');
        toast.className = `toast ${type} bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 transform transition-all duration-300 translate-x-full`;

        const icons = {
            success: 'fa-check-circle text-green-500',
            error: 'fa-exclamation-circle text-red-500',
            warning: 'fa-exclamation-triangle text-yellow-500',
            info: 'fa-info-circle text-blue-500'
        };

        const colors = {
            success: 'border-green-200 bg-green-50 dark:bg-green-900 dark:border-green-700',
            error: 'border-red-200 bg-red-50 dark:bg-red-900 dark:border-red-700',
            warning: 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900 dark:border-yellow-700',
            info: 'border-blue-200 bg-blue-50 dark:bg-blue-900 dark:border-blue-700'
        };

        toast.className = `toast ${type} ${colors[type]} rounded-lg shadow-lg p-4 transform transition-all duration-300 translate-x-full`;

        toast.innerHTML = `
            <div class="flex items-start">
                <i class="fas ${icons[type]} text-xl mr-3 mt-0.5"></i>
                <div class="flex-1">
                    <p class="text-sm font-medium text-gray-900 dark:text-white">${message}</p>
                </div>
                <button onclick="this.closest('.toast').remove()" class="ml-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        return toast;
    }

    removeToast(toast) {
        toast.classList.remove('show');
        toast.classList.add('translate-x-full');
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    // Show browser notification
    showBrowserNotification(message, type = 'info') {
        if ('Notification' in window && Notification.permission === 'granted') {
            const title = 'FitTracker';
            const options = {
                body: message,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: type,
                requireInteraction: false
            };

            try {
                new Notification(title, options);
            } catch (error) {
                console.log('Browser notification failed:', error);
            }
        }
    }

    // Show success notification
    showSuccess(message) {
        this.showToast(message, 'success');
    }

    // Show error notification
    showError(message) {
        this.showToast(message, 'error');
    }

    // Show warning notification
    showWarning(message) {
        this.showToast(message, 'warning');
    }

    // Show info notification
    showInfo(message) {
        this.showToast(message, 'info');
    }

    // Show loading notification
    showLoading(message = 'Loading...') {
        const loadingToast = document.createElement('div');
        loadingToast.className = 'toast loading bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 transform transition-all duration-300 translate-x-full';
        loadingToast.innerHTML = `
            <div class="flex items-center">
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-3"></div>
                <p class="text-sm font-medium text-gray-900 dark:text-white">${message}</p>
            </div>
        `;

        this.container.appendChild(loadingToast);

        setTimeout(() => {
            loadingToast.classList.add('show');
        }, 100);

        return loadingToast;
    }

    hideLoading(loadingToast) {
        if (loadingToast && loadingToast.parentNode) {
            this.removeToast(loadingToast);
        }
    }

    // Show confirmation dialog
    async showConfirm(message, title = 'Confirm') {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
            modal.innerHTML = `
                <div class="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm mx-4">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">${title}</h3>
                    <p class="text-gray-600 dark:text-gray-400 mb-4">${message}</p>
                    <div class="flex justify-end space-x-3">
                        <button class="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                            Cancel
                        </button>
                        <button class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            Confirm
                        </button>
                    </div>
                </div>
            `;

            const cancelBtn = modal.querySelector('button:first-child');
            const confirmBtn = modal.querySelector('button:last-child');

            cancelBtn.addEventListener('click', () => {
                document.body.removeChild(modal);
                resolve(false);
            });

            confirmBtn.addEventListener('click', () => {
                document.body.removeChild(modal);
                resolve(true);
            });

            document.body.appendChild(modal);
        });
    }

    // Show input dialog
    async showInput(message, title = 'Input', defaultValue = '') {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
            modal.innerHTML = `
                <div class="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm mx-4">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">${title}</h3>
                    <p class="text-gray-600 dark:text-gray-400 mb-4">${message}</p>
                    <input type="text" value="${defaultValue}" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white mb-4">
                    <div class="flex justify-end space-x-3">
                        <button class="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                            Cancel
                        </button>
                        <button class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            OK
                        </button>
                    </div>
                </div>
            `;

            const input = modal.querySelector('input');
            const cancelBtn = modal.querySelector('button:first-child');
            const okBtn = modal.querySelector('button:last-child');

            cancelBtn.addEventListener('click', () => {
                document.body.removeChild(modal);
                resolve(null);
            });

            okBtn.addEventListener('click', () => {
                const value = input.value;
                document.body.removeChild(modal);
                resolve(value);
            });

            // Focus on input
            setTimeout(() => input.focus(), 100);

            document.body.appendChild(modal);
        });
    }

    // Show achievement notification
    showAchievement(achievement) {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-lg shadow-lg z-50 animate-bounce max-w-sm';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${achievement.icon} text-2xl mr-3"></i>
                <div class="flex-1">
                    <h4 class="font-bold">Achievement Unlocked!</h4>
                    <p class="text-sm">${achievement.name}</p>
                    <p class="text-xs opacity-90">+${achievement.points} points</p>
                </div>
                <button onclick="this.closest('.fixed').remove()" class="ml-2 text-white opacity-80 hover:opacity-100">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Remove after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    // Show level up notification
    showLevelUp(level) {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-lg shadow-lg z-50 animate-pulse max-w-sm';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-level-up-alt text-2xl mr-3"></i>
                <div class="flex-1">
                    <h4 class="font-bold">Level Up!</h4>
                    <p class="text-sm">You reached Level ${level}</p>
                </div>
                <button onclick="this.closest('.fixed').remove()" class="ml-2 text-white opacity-80 hover:opacity-100">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Remove after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 4000);
    }

    // Clear all notifications
    clearAll() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }

    // Get notification preferences
    getPreferences() {
        const saved = localStorage.getItem('fitTracker_notificationPreferences');
        return saved ? JSON.parse(saved) : {
            browser: true,
            toast: true,
            sound: false
        };
    }

    // Set notification preferences
    setPreferences(preferences) {
        localStorage.setItem('fitTracker_notificationPreferences', JSON.stringify(preferences));
    }
}

// Initialize notification manager
document.addEventListener('DOMContentLoaded', () => {
    window.notificationManager = new NotificationManager();
});