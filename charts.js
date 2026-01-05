// FitTracker - Charts and Analytics Module

class ChartsManager {
    constructor() {
        this.charts = {};
        this.setupCharts();
    }

    setupCharts() {
        // Initialize charts when DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            this.createCaloriesChart();
            this.createStepsChart();
            this.createBMIChart();
            this.createWorkoutChart();
        });
    }

    createCaloriesChart() {
        const ctx = document.getElementById('caloriesChart');
        if (!ctx) return;

        // Sample data for the last 7 days
        const labels = this.getLast7Days();
        const burnedData = this.getCaloriesBurnedData();
        const consumedData = this.getCaloriesConsumedData();

        this.charts.calories = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Calories Burned',
                    data: burnedData,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Calories Consumed',
                    data: consumedData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Weekly Calories Overview',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        labels: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    y: {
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

    createStepsChart() {
        const ctx = document.getElementById('stepsChart');
        if (!ctx) return;

        const labels = this.getLast7Days();
        const stepsData = this.getStepsData();

        this.charts.steps = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Steps',
                    data: stepsData,
                    backgroundColor: '#3b82f6',
                    borderColor: '#2563eb',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Weekly Steps Progress',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    y: {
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

    createBMIChart() {
        const ctx = document.getElementById('bmiChart');
        if (!ctx) return;

        const bmiHistory = this.getBMIHistory();
        const labels = bmiHistory.map(entry => entry.date);
        const bmiData = bmiHistory.map(entry => entry.bmi);

        // BMI categories for reference
        const healthyRange = bmiData.map(() => 18.5);
        const overweightRange = bmiData.map(() => 25);
        const obeseRange = bmiData.map(() => 30);

        this.charts.bmi = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Your BMI',
                    data: bmiData,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: false
                }, {
                    label: 'Healthy Range Start',
                    data: healthyRange,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderDash: [5, 5],
                    fill: false
                }, {
                    label: 'Overweight Range Start',
                    data: overweightRange,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderDash: [5, 5],
                    fill: false
                }, {
                    label: 'Obese Range Start',
                    data: obeseRange,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderDash: [5, 5],
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'BMI Trend Over Time',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb'
                        },
                        ticks: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280'
                        }
                    },
                    y: {
                        min: 15,
                        max: 35,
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

    createWorkoutChart() {
        const ctx = document.getElementById('workoutChart');
        if (!ctx) return;

        const workoutData = this.getWorkoutData();
        const labels = Object.keys(workoutData);
        const durationData = Object.values(workoutData).map(d => d.duration);
        const caloriesData = Object.values(workoutData).map(d => d.calories);

        this.charts.workouts = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Duration (min)',
                    data: durationData,
                    backgroundColor: [
                        '#3b82f6', // cardio
                        '#8b5cf6', // strength
                        '#10b981', // yoga
                        '#f59e0b'  // stretching
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Workouts by Category',
                        color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#6b7280',
                            padding: 20
                        }
                    }
                }
            }
        });
    }

    // Data generation functions
    getLast7Days() {
        const days = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        }
        
        return days;
    }

    getCaloriesBurnedData() {
        // Generate sample data or use real data from tracker
        if (window.fitTracker && window.fitTracker.activities) {
            // Return array of 7 days of burned calories
            return Array.from({ length: 7 }, (_, i) => {
                const variation = Math.random() * 200 - 100;
                return Math.max(0, window.fitTracker.activities.caloriesBurned + variation);
            });
        }
        
        // Fallback sample data
        return [450, 520, 380, 610, 490, 550, 470];
    }

    getCaloriesConsumedData() {
        // Generate sample data or use real data from tracker
        if (window.fitTracker && window.fitTracker.activities) {
            // Return array of 7 days of consumed calories
            return Array.from({ length: 7 }, (_, i) => {
                const variation = Math.random() * 300 - 150;
                return Math.max(0, window.fitTracker.activities.caloriesConsumed + variation);
            });
        }
        
        // Fallback sample data
        return [1800, 2100, 1950, 2300, 2000, 2200, 1900];
    }

    getStepsData() {
        // Generate sample data or use real data from tracker
        if (window.fitTracker && window.fitTracker.activities) {
            // Return array of 7 days of steps
            return Array.from({ length: 7 }, (_, i) => {
                const variation = Math.random() * 2000 - 1000;
                return Math.max(0, window.fitTracker.activities.steps + variation);
            });
        }
        
        // Fallback sample data
        return [8500, 12000, 7800, 10500, 9200, 11000, 9800];
    }

    getBMIHistory() {
        // Return BMI history if available, otherwise generate sample data
        if (window.fitTracker && window.fitTracker.userProfile && window.fitTracker.userProfile.bmi) {
            return [
                { date: 'Jan 1', bmi: parseFloat(window.fitTracker.userProfile.bmi) + 0.5 },
                { date: 'Jan 15', bmi: parseFloat(window.fitTracker.userProfile.bmi) + 0.2 },
                { date: 'Feb 1', bmi: parseFloat(window.fitTracker.userProfile.bmi) },
                { date: 'Feb 15', bmi: parseFloat(window.fitTracker.userProfile.bmi) - 0.3 }
            ];
        }
        
        // Fallback sample data
        return [
            { date: 'Jan 1', bmi: 26.2 },
            { date: 'Jan 15', bmi: 25.8 },
            { date: 'Feb 1', bmi: 25.4 },
            { date: 'Feb 15', bmi: 25.1 }
        ];
    }

    getWorkoutData() {
        // Return workout data by category
        if (window.fitTracker && window.fitTracker.workouts) {
            const data = {
                cardio: { duration: 0, calories: 0, count: 0 },
                strength: { duration: 0, calories: 0, count: 0 },
                yoga: { duration: 0, calories: 0, count: 0 },
                stretching: { duration: 0, calories: 0, count: 0 }
            };

            window.fitTracker.workouts.forEach(workout => {
                if (data[workout.category]) {
                    data[workout.category].duration += workout.duration || 0;
                    data[workout.category].calories += workout.calories || 0;
                    data[workout.category].count += 1;
                }
            });

            return data;
        }
        
        // Fallback sample data
        return {
            cardio: { duration: 180, calories: 450, count: 3 },
            strength: { duration: 240, calories: 380, count: 4 },
            yoga: { duration: 120, calories: 180, count: 2 },
            stretching: { duration: 60, calories: 80, count: 1 }
        };
    }

    // Update charts when data changes
    updateCharts() {
        // Destroy existing charts
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });

        // Recreate charts with updated data
        this.createCaloriesChart();
        this.createStepsChart();
        this.createBMIChart();
        this.createWorkoutChart();
    }

    // Create progress visualization
    createProgressVisualization() {
        const container = document.getElementById('progressVisualization');
        if (!container) return;

        const weeklyData = this.getWeeklyProgressData();
        
        let html = '<div class="grid grid-cols-7 gap-2">';
        
        weeklyData.forEach((day, index) => {
            const height = Math.min((day.progress / 100) * 100, 100);
            const isToday = index === new Date().getDay();
            
            html += `
                <div class="text-center">
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-lg h-20 mb-2 flex items-end justify-center">
                        <div class="bg-gradient-to-t from-blue-600 to-blue-400 rounded-lg w-full mx-1 transition-all duration-300" 
                             style="height: ${height}%">
                            ${isToday ? '<div class="w-1 h-1 bg-white rounded-full mx-auto mb-1"></div>' : ''}
                        </div>
                    </div>
                    <p class="text-xs text-gray-600 dark:text-gray-400">${day.label}</p>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }

    getWeeklyProgressData() {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        
        return days.map((day, index) => {
            // Generate sample progress data
            const progress = Math.random() * 60 + 20; // 20-80% progress
            return {
                label: day,
                progress: progress,
                isToday: index === today.getDay()
            };
        });
    }

    // Export chart data
    exportChartData() {
        const data = {
            calories: this.getCaloriesBurnedData(),
            steps: this.getStepsData(),
            bmi: this.getBMIHistory(),
            workouts: this.getWorkoutData()
        };

        return data;
    }
}

// Initialize charts manager
document.addEventListener('DOMContentLoaded', () => {
    window.chartsManager = new ChartsManager();
});

// Global function to update charts
function updateCharts() {
    if (window.chartsManager) {
        window.chartsManager.updateCharts();
    }
}