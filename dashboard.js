// Dashboard Management
class DashboardManager {
    constructor() {
        this.widgets = JSON.parse(localStorage.getItem('dashboardWidgets')) || this.getDefaultWidgets();
        this.init();
    }

    getDefaultWidgets() {
        return [
            {
                id: 'today-summary',
                type: 'today-summary',
                title: 'Today\'s Summary',
                position: 0,
                enabled: true
            },
            {
                id: 'steps-widget',
                type: 'steps',
                title: 'Steps Today',
                position: 1,
                enabled: true
            },
            {
                id: 'calories-widget',
                type: 'calories',
                title: 'Calories Burned',
                position: 2,
                enabled: true
            },
            {
                id: 'water-widget',
                type: 'water',
                title: 'Water Intake',
                position: 3,
                enabled: true
            },
            {
                id: 'workouts-widget',
                type: 'workouts',
                title: 'Recent Workouts',
                position: 4,
                enabled: true
            },
            {
                id: 'achievements-widget',
                type: 'achievements',
                title: 'Achievements',
                position: 5,
                enabled: true
            }
        ];
    }

    init() {
        this.renderWidgets();
        this.setupDragAndDrop();
        this.setupEventListeners();
        this.startAutoRefresh();
    }

    renderWidgets() {
        const grid = document.getElementById('dashboardGrid');
        if (!grid) return;

        grid.innerHTML = '';
        
        const enabledWidgets = this.widgets
            .filter(widget => widget.enabled)
            .sort((a, b) => a.position - b.position);

        enabledWidgets.forEach(widget => {
            const widgetElement = this.createWidgetElement(widget);
            grid.appendChild(widgetElement);
        });

        this.updateWidgetData();
    }

    createWidgetElement(widget) {
        const div = document.createElement('div');
        div.className = 'widget-card bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 relative';
        div.dataset.widgetId = widget.id;
        
        const dragHandle = document.createElement('div');
        dragHandle.className = 'drag-handle absolute top-2 right-2 text-gray-400 hover:text-gray-600';
        dragHandle.innerHTML = '<i class="fas fa-grip-vertical"></i>';
        
        div.innerHTML = `
            <div class="flex justify-between items-center mb-4">
                <h4 class="text-lg font-semibold text-gray-900 dark:text-white">${widget.title}</h4>
                <div class="flex items-center space-x-2">
                    <button class="widget-settings text-gray-400 hover:text-gray-600" data-widget-id="${widget.id}">
                        <i class="fas fa-cog"></i>
                    </button>
                    <button class="widget-remove text-gray-400 hover:text-red-600" data-widget-id="${widget.id}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div id="${widget.id}-content" class="widget-content">
                ${this.getWidgetContent(widget)}
            </div>
        `;
        
        div.querySelector('.widget-settings').parentElement.insertBefore(dragHandle, div.querySelector('.widget-settings'));
        
        return div;
    }

    getWidgetContent(widget) {
        switch (widget.type) {
            case 'today-summary':
                return this.getTodaySummaryContent();
            case 'steps':
                return this.getStepsContent();
            case 'calories':
                return this.getCaloriesContent();
            case 'water':
                return this.getWaterContent();
            case 'workouts':
                return this.getWorkoutsContent();
            case 'achievements':
                return this.getAchievementsContent();
            default:
                return '<p class="text-gray-500">Widget content not available</p>';
        }
    }

    getTodaySummaryContent() {
        const today = new Date().toISOString().split('T')[0];
        const stepsData = JSON.parse(localStorage.getItem('stepsData') || '{}');
        const waterData = JSON.parse(localStorage.getItem('waterData') || '{}');
        const workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');

        const todaySteps = stepsData[today] || 0;
        const todayWater = waterData[today] || 0;
        const todayWorkouts = workouts.filter(w => w.date === today).length;
        const stepGoal = userProfile.stepGoal || 10000;
        const waterGoal = userProfile.waterGoal || 2000;

        const stepsPercentage = Math.min((todaySteps / stepGoal) * 100, 100);
        const waterPercentage = Math.min((todayWater / waterGoal) * 100, 100);

        return `
            <div class="space-y-4">
                <div class="flex justify-between items-center">
                    <span class="text-sm text-gray-600 dark:text-gray-400">Steps</span>
                    <span class="font-semibold text-gray-900 dark:text-white">${todaySteps.toLocaleString()}/${stepGoal.toLocaleString()}</span>
                </div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div class="bg-green-500 h-2 rounded-full transition-all duration-300" style="width: ${stepsPercentage}%"></div>
                </div>
                
                <div class="flex justify-between items-center">
                    <span class="text-sm text-gray-600 dark:text-gray-400">Water</span>
                    <span class="font-semibold text-gray-900 dark:text-white">${todayWater}ml/${waterGoal}ml</span>
                </div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div class="bg-cyan-500 h-2 rounded-full transition-all duration-300" style="width: ${waterPercentage}%"></div>
                </div>
                
                <div class="flex justify-between items-center">
                    <span class="text-sm text-gray-600 dark:text-gray-400">Workouts</span>
                    <span class="font-semibold text-gray-900 dark:text-white">${todayWorkouts}</span>
                </div>
                
                <div class="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-gray-600 dark:text-gray-400">Streak</span>
                        <span class="font-semibold text-orange-500">${this.calculateStreak()} days</span>
                    </div>
                </div>
            </div>
        `;
    }

    getStepsContent() {
        const today = new Date().toISOString().split('T')[0];
        const stepsData = JSON.parse(localStorage.getItem('stepsData') || '{}');
        const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        
        const todaySteps = stepsData[today] || 0;
        const stepGoal = userProfile.stepGoal || 10000;
        const percentage = Math.min((todaySteps / stepGoal) * 100, 100);

        return `
            <div class="text-center">
                <div class="relative inline-flex items-center justify-center mb-4">
                    <svg class="progress-ring" width="120" height="120">
                        <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" stroke-width="10"></circle>
                        <circle cx="60" cy="60" r="50" fill="none" stroke="#10b981" stroke-width="10" class="progress-ring-circle" 
                                stroke-dasharray="314.16 314.16" stroke-dashoffset="${314.16 - (percentage / 100) * 314.16}"></circle>
                    </svg>
                    <div class="absolute inset-0 flex flex-col items-center justify-center">
                        <span class="text-2xl font-bold text-gray-900 dark:text-white">${todaySteps.toLocaleString()}</span>
                        <span class="text-sm text-gray-600 dark:text-gray-400">steps</span>
                    </div>
                </div>
                <div class="text-sm text-gray-600 dark:text-gray-400 mb-2">Goal: ${stepGoal.toLocaleString()}</div>
                <div class="text-xs text-gray-500 dark:text-gray-500">${Math.round(percentage)}% Complete</div>
            </div>
        `;
    }

    getCaloriesContent() {
        const today = new Date().toISOString().split('T')[0];
        const workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        
        const todayCalories = workouts
            .filter(w => w.date === today)
            .reduce((sum, w) => sum + (w.calories || 0), 0);
        
        const calorieGoal = userProfile.calorieGoal || 500;
        const percentage = Math.min((todayCalories / calorieGoal) * 100, 100);

        return `
            <div class="text-center">
                <div class="text-3xl font-bold text-gray-900 dark:text-white mb-2">${todayCalories}</div>
                <div class="text-sm text-gray-600 dark:text-gray-400 mb-4">calories burned</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-2">
                    <div class="bg-orange-500 h-3 rounded-full transition-all duration-300" style="width: ${percentage}%"></div>
                </div>
                <div class="text-xs text-gray-500 dark:text-gray-500">Goal: ${calorieGoal} cal (${Math.round(percentage)}%)</div>
            </div>
        `;
    }

    getWaterContent() {
        const today = new Date().toISOString().split('T')[0];
        const waterData = JSON.parse(localStorage.getItem('waterData') || '{}');
        const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        
        const todayWater = waterData[today] || 0;
        const waterGoal = userProfile.waterGoal || 2000;
        const percentage = Math.min((todayWater / waterGoal) * 100, 100);
        const glasses = Math.floor(todayWater / 250);

        return `
            <div class="text-center">
                <div class="text-3xl font-bold text-cyan-500 mb-2">${todayWater}ml</div>
                <div class="text-sm text-gray-600 dark:text-gray-400 mb-4">water consumed</div>
                <div class="flex justify-center mb-2">
                    ${Array.from({length: Math.ceil(waterGoal / 250)}, (_, i) => `
                        <i class="fas fa-glass-water text-lg mx-1 ${i < glasses ? 'text-cyan-500' : 'text-gray-300 dark:text-gray-600'}"></i>
                    `).join('')}
                </div>
                <div class="text-xs text-gray-500 dark:text-gray-500">${glasses} / ${Math.ceil(waterGoal / 250)} glasses</div>
            </div>
        `;
    }

    getWorkoutsContent() {
        const workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        const recentWorkouts = workouts
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 3);

        if (recentWorkouts.length === 0) {
            return '<p class="text-gray-500 text-center py-4">No workouts yet</p>';
        }

        return `
            <div class="space-y-3">
                ${recentWorkouts.map(workout => `
                    <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div class="flex items-center space-x-3">
                            <div class="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                                <i class="fas ${this.getWorkoutIcon(workout.category)} text-blue-600 dark:text-blue-400"></i>
                            </div>
                            <div>
                                <div class="font-medium text-gray-900 dark:text-white">${workout.name}</div>
                                <div class="text-xs text-gray-600 dark:text-gray-400">${this.formatDate(workout.date)}</div>
                            </div>
                        </div>
                        <div class="text-right">
                            <div class="text-sm font-medium text-gray-900 dark:text-white">${workout.duration}min</div>
                            <div class="text-xs text-gray-600 dark:text-gray-400">${workout.calories} cal</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getAchievementsContent() {
        const achievements = JSON.parse(localStorage.getItem('achievements') || '[]');
        const recentAchievements = achievements.slice(-3);

        if (recentAchievements.length === 0) {
            return '<p class="text-gray-500 text-center py-4">No achievements yet</p>';
        }

        return `
            <div class="space-y-3">
                ${recentAchievements.map(achievement => `
                    <div class="flex items-center space-x-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900 dark:to-orange-900 rounded-lg border border-yellow-200 dark:border-yellow-700">
                        <div class="flex-shrink-0">
                            <div class="w-12 h-12 rounded-full ${achievement.rarity === 'gold' ? 'badge-gold' : achievement.rarity === 'silver' ? 'badge-silver' : 'badge-bronze'} flex items-center justify-center">
                                <i class="fas ${achievement.icon} text-lg"></i>
                            </div>
                        </div>
                        <div class="flex-1">
                            <div class="font-medium text-gray-900 dark:text-white">${achievement.name}</div>
                            <div class="text-xs text-gray-600 dark:text-gray-400">${achievement.description}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getWorkoutIcon(category) {
        const icons = {
            cardio: 'fa-heartbeat',
            strength: 'fa-dumbbell',
            yoga: 'fa-spa',
            stretching: 'fa-person-walking',
            sports: 'fa-basketball',
            other: 'fa-question'
        };
        return icons[category] || 'fa-question';
    }

    updateWidgetData() {
        // Update all widget content
        this.widgets.forEach(widget => {
            if (widget.enabled) {
                const contentElement = document.getElementById(widget.id + '-content');
                if (contentElement) {
                    contentElement.innerHTML = this.getWidgetContent(widget);
                }
            }
        });
    }

    setupDragAndDrop() {
        const grid = document.getElementById('dashboardGrid');
        if (!grid) return;

        new Sortable(grid, {
            animation: 150,
            handle: '.drag-handle',
            onEnd: (evt) => {
                this.updateWidgetPositions();
            }
        });
    }

    updateWidgetPositions() {
        const grid = document.getElementById('dashboardGrid');
        if (!grid) return;

        const widgetElements = grid.querySelectorAll('.widget-card');
        widgetElements.forEach((element, index) => {
            const widgetId = element.dataset.widgetId;
            const widget = this.widgets.find(w => w.id === widgetId);
            if (widget) {
                widget.position = index;
            }
        });

        this.saveWidgets();
    }

    setupEventListeners() {
        // Widget settings
        document.addEventListener('click', (e) => {
            if (e.target.closest('.widget-settings')) {
                const widgetId = e.target.closest('.widget-settings').dataset.widgetId;
                this.openWidgetSettings(widgetId);
            }
        });

        // Widget remove
        document.addEventListener('click', (e) => {
            if (e.target.closest('.widget-remove')) {
                const widgetId = e.target.closest('.widget-remove').dataset.widgetId;
                this.removeWidget(widgetId);
            }
        });

        // Add widget button
        const addWidgetBtn = document.getElementById('addWidgetBtn');
        if (addWidgetBtn) {
            addWidgetBtn.addEventListener('click', () => this.openAddWidgetModal());
        }

        // Reset layout button
        const resetLayoutBtn = document.getElementById('resetLayoutBtn');
        if (resetLayoutBtn) {
            resetLayoutBtn.addEventListener('click', () => this.resetLayout());
        }
    }

    openWidgetSettings(widgetId) {
        // Implement widget settings modal
        console.log('Open settings for widget:', widgetId);
    }

    removeWidget(widgetId) {
        const widget = this.widgets.find(w => w.id === widgetId);
        if (widget) {
            widget.enabled = false;
            this.saveWidgets();
            this.renderWidgets();
        }
    }

    openAddWidgetModal() {
        // Implement add widget modal
        console.log('Open add widget modal');
    }

    resetLayout() {
        this.widgets = this.getDefaultWidgets();
        this.saveWidgets();
        this.renderWidgets();
    }

    startAutoRefresh() {
        // Refresh widget data every 30 seconds
        setInterval(() => {
            this.updateWidgetData();
        }, 30000);
    }

    calculateStreak() {
        const workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        if (workouts.length === 0) return 0;

        const sortedDates = [...new Set(workouts.map(w => w.date))].sort().reverse();
        let streak = 0;
        const today = new Date().toISOString().split('T')[0];
        
        for (let i = 0; i < sortedDates.length; i++) {
            const date = new Date(sortedDates[i]);
            const expectedDate = new Date();
            expectedDate.setDate(expectedDate.getDate() - i);
            
            if (date.toISOString().split('T')[0] === expectedDate.toISOString().split('T')[0]) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
    }

    saveWidgets() {
        localStorage.setItem('dashboardWidgets', JSON.stringify(this.widgets));
    }
}