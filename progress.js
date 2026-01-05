// Progress Tracking and Analytics
class ProgressTracker {
    constructor() {
        this.workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        this.stepsData = JSON.parse(localStorage.getItem('stepsData') || '{}');
        this.waterData = JSON.parse(localStorage.getItem('waterData') || '{}');
        this.userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderCharts();
        this.updateProgressSummary();
    }

    setupEventListeners() {
        // Chart type selectors
        document.addEventListener('click', (e) => {
            if (e.target.closest('.chart-type-selector')) {
                const selector = e.target.closest('.chart-type-selector');
                const chartId = selector.dataset.chartId;
                const chartType = e.target.dataset.chartType;
                this.changeChartType(chartId, chartType);
            }
        });

        // Time range selectors
        document.addEventListener('change', (e) => {
            if (e.target.closest('.time-range-selector')) {
                const selector = e.target.closest('.time-range-selector');
                const chartId = selector.dataset.chartId;
                const timeRange = selector.value;
                this.changeTimeRange(chartId, timeRange);
            }
        });

        // Export buttons
        document.addEventListener('click', (e) => {
            if (e.target.closest('.export-btn')) {
                const btn = e.target.closest('.export-btn');
                const type = btn.dataset.exportType;
                this.exportData(type);
            }
        });
    }

    renderCharts() {
        this.renderStepsChart();
        this.renderCaloriesChart();
        this.renderWorkoutDurationChart();
        this.renderBMITrendChart();
    }

    renderStepsChart() {
        const ctx = document.getElementById('stepsChart');
        if (!ctx) return;

        const history = this.getStepsHistory(30); // 30 days
        const labels = history.map(h => h.day);
        const data = history.map(h => h.steps);
        const stepGoal = this.userProfile.stepGoal || 10000;

        if (this.charts.steps) {
            this.charts.steps.destroy();
        }

        this.charts.steps = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Steps',
                    data: data,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Goal',
                    data: Array(labels.length).fill(stepGoal),
                    borderColor: '#6b7280',
                    borderDash: [5, 5],
                    borderWidth: 1,
                    fill: false,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Daily Steps Progress',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        labels: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    x: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    }
                }
            }
        });
    }

    renderCaloriesChart() {
        const ctx = document.getElementById('caloriesChart');
        if (!ctx) return;

        const history = this.getNetCaloriesHistory(30);
        const labels = history.map(h => h.day);
        const netData = history.map(h => h.net);
        const burnedData = history.map(h => h.burned);
        const consumedData = history.map(h => h.consumed);

        if (this.charts.calories) {
            this.charts.calories.destroy();
        }

        this.charts.calories = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Calories Burned',
                    data: burnedData,
                    backgroundColor: '#f59e0b',
                    borderColor: '#f59e0b',
                    borderWidth: 1
                }, {
                    label: 'Calories Consumed',
                    data: consumedData,
                    backgroundColor: '#3b82f6',
                    borderColor: '#3b82f6',
                    borderWidth: 1
                }, {
                    label: 'Net Calories',
                    data: netData,
                    backgroundColor: netData.map(val => val > 0 ? '#ef4444' : '#10b981'),
                    borderColor: netData.map(val => val > 0 ? '#ef4444' : '#10b981'),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Calories Tracking',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        labels: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827'
                        }
                    }
                },
                scales: {
                    y: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    x: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    }
                }
            }
        });
    }

    renderWorkoutDurationChart() {
        const ctx = document.getElementById('workoutDurationChart');
        if (!ctx) return;

        const weeklyData = this.getWorkoutsByWeek();
        const labels = weeklyData.map(w => new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        const durationData = weeklyData.map(w => w.duration);
        const workoutCountData = weeklyData.map(w => w.count);

        if (this.charts.workoutDuration) {
            this.charts.workoutDuration.destroy();
        }

        this.charts.workoutDuration = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Duration (min)',
                    data: durationData,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderWidth: 2,
                    yAxisID: 'y'
                }, {
                    label: 'Workout Count',
                    data: workoutCountData,
                    borderColor: '#06b6d4',
                    backgroundColor: 'rgba(6, 182, 212, 0.1)',
                    borderWidth: 2,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Workout Progress',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: { size: 16, weight: 'bold' }
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        grid: {
                            drawOnChartArea: false,
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    x: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    }
                }
            }
        });
    }

    renderBMITrendChart() {
        const ctx = document.getElementById('bmiTrendChart');
        if (!ctx) return;

        const bmiHistory = this.getBMIHistory(30);
        const labels = bmiHistory.map(h => h.day);
        const bmiData = bmiHistory.map(h => h.bmi);

        if (this.charts.bmiTrend) {
            this.charts.bmiTrend.destroy();
        }

        this.charts.bmiTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'BMI',
                    data: bmiData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Normal Range',
                    data: Array(labels.length).fill(18.5),
                    borderColor: '#10b981',
                    borderDash: [5, 5],
                    borderWidth: 1,
                    fill: false,
                    pointRadius: 0
                }, {
                    label: 'Overweight',
                    data: Array(labels.length).fill(25),
                    borderColor: '#f59e0b',
                    borderDash: [5, 5],
                    borderWidth: 1,
                    fill: false,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'BMI Trend',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: { size: 16, weight: 'bold' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    x: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    }
                }
            }
        });
    }

    changeChartType(chartId, chartType) {
        const chart = this.charts[chartId];
        if (chart) {
            chart.config.type = chartType;
            chart.update();
        }
    }

    changeTimeRange(chartId, timeRange) {
        const days = parseInt(timeRange);
        
        switch (chartId) {
            case 'steps':
                this.renderStepsChart(days);
                break;
            case 'calories':
                this.renderCaloriesChart(days);
                break;
            case 'workoutDuration':
                this.renderWorkoutDurationChart(days);
                break;
            case 'bmiTrend':
                this.renderBMITrendChart(days);
                break;
        }
    }

    updateProgressSummary() {
        const summaryContainer = document.getElementById('progressSummary');
        if (!summaryContainer) return;

        const stats = this.calculateProgressStats();
        
        summaryContainer.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                    <div class="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">${stats.totalWorkouts}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Total Workouts</div>
                    <div class="text-xs text-gray-500 dark:text-gray-500 mt-1">${stats.workoutStreak} day streak</div>
                </div>
                
                <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                    <div class="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">${stats.totalSteps.toLocaleString()}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Total Steps</div>
                    <div class="text-xs text-gray-500 dark:text-gray-500 mt-1">Avg: ${Math.round(stats.avgSteps).toLocaleString()}/day</div>
                </div>
                
                <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                    <div class="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">${stats.totalCalories.toLocaleString()}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Calories Burned</div>
                    <div class="text-xs text-gray-500 dark:text-gray-500 mt-1">Avg: ${Math.round(stats.avgCalories)}/day</div>
                </div>
                
                <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                    <div class="text-3xl font-bold text-cyan-600 dark:text-cyan-400 mb-2">${stats.totalWater}L</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">Water Consumed</div>
                    <div class="text-xs text-gray-500 dark:text-gray-500 mt-1">Avg: ${Math.round(stats.avgWater)}ml/day</div>
                </div>
            </div>
            
            <div class="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h4 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Weekly Progress</h4>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="text-center">
                        <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">${stats.weeklyWorkouts}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">Workouts This Week</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-indigo-600 dark:text-indigo-400">${stats.weeklySteps.toLocaleString()}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">Steps This Week</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-teal-600 dark:text-teal-400">${stats.weeklyCalories.toLocaleString()}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">Calories This Week</div>
                    </div>
                </div>
            </div>
        `;
    }

    calculateProgressStats() {
        const now = new Date();
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        // Calculate workout stats
        const totalWorkouts = this.workouts.length;
        const weeklyWorkouts = this.workouts.filter(w => new Date(w.date) >= weekAgo).length;
        const workoutStreak = this.calculateWorkoutStreak();
        
        // Calculate steps stats
        const stepsHistory = this.getStepsHistory(30);
        const totalSteps = stepsHistory.reduce((sum, h) => sum + h.steps, 0);
        const avgSteps = totalSteps / stepsHistory.length;
        const weeklySteps = stepsHistory.filter(h => new Date(h.date) >= weekAgo).reduce((sum, h) => sum + h.steps, 0);
        
        // Calculate calories stats
        const caloriesHistory = this.getCaloriesBurnedHistory(30);
        const totalCalories = caloriesHistory.reduce((sum, h) => sum + h.calories, 0);
        const avgCalories = totalCalories / caloriesHistory.length;
        const weeklyCalories = caloriesHistory.filter(h => new Date(h.date) >= weekAgo).reduce((sum, h) => sum + h.calories, 0);
        
        // Calculate water stats
        const waterHistory = this.getWaterHistory(30);
        const totalWater = waterHistory.reduce((sum, h) => sum + h.water, 0);
        const avgWater = totalWater / waterHistory.length;
        
        return {
            totalWorkouts,
            workoutStreak,
            weeklyWorkouts,
            totalSteps,
            avgSteps,
            weeklySteps,
            totalCalories,
            avgCalories,
            weeklyCalories,
            totalWater: Math.round(totalWater / 1000), // Convert to liters
            avgWater: Math.round(avgWater)
        };
    }

    calculateWorkoutStreak() {
        const sortedDates = [...new Set(this.workouts.map(w => w.date))].sort().reverse();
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

    getBMIHistory(days = 30) {
        const history = [];
        const today = new Date();
        
        // For demo purposes, we'll create a simulated BMI history
        // In a real app, you'd store BMI calculations with timestamps
        const currentBMI = this.userProfile.bmi || 22;
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            // Simulate small BMI variations
            const variation = (Math.random() - 0.5) * 2; // ±1 BMI variation
            const bmi = Math.max(15, Math.min(35, currentBMI + variation));
            
            history.push({
                date: dateStr,
                bmi: Math.round(bmi * 10) / 10,
                day: date.toLocaleDateString('en-US', { weekday: 'short' })
            });
        }
        
        return history;
    }

    exportData(type) {
        let data, filename;
        
        switch (type) {
            case 'workouts':
                data = this.workouts;
                filename = 'workouts-data.json';
                break;
            case 'steps':
                data = this.stepsData;
                filename = 'steps-data.json';
                break;
            case 'progress':
                data = {
                    workouts: this.workouts,
                    stepsData: this.stepsData,
                    waterData: this.waterData,
                    userProfile: this.userProfile,
                    achievements: JSON.parse(localStorage.getItem('achievements') || '[]')
                };
                filename = 'progress-data.json';
                break;
            default:
                return;
        }
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        window.fitTrackerApp.showToast(`Data exported as ${filename}`, 'success');
    }

    // Reuse methods from other managers
    getStepsHistory(days = 7) {
        if (window.fitTrackerApp && window.fitTrackerApp.tracking) {
            return window.fitTrackerApp.tracking.getStepsHistory(days);
        }
        return [];
    }

    getCaloriesBurnedHistory(days = 7) {
        if (window.fitTrackerApp && window.fitTrackerApp.tracking) {
            return window.fitTrackerApp.tracking.getCaloriesBurnedHistory(days);
        }
        return [];
    }

    getNetCaloriesHistory(days = 7) {
        if (window.fitTrackerApp && window.fitTrackerApp.tracking) {
            return window.fitTrackerApp.tracking.getNetCaloriesHistory(days);
        }
        return [];
    }

    getWorkoutsByWeek() {
        if (window.fitTrackerApp && window.fitTrackerApp.workouts) {
            return window.fitTrackerApp.workouts.getWorkoutsByWeek();
        }
        return [];
    }

    getWaterHistory(days = 7) {
        if (window.fitTrackerApp && window.fitTrackerApp.tracking) {
            return window.fitTrackerApp.tracking.getWaterHistory(days);
        }
        return [];
    }
}