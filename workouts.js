// Workout Management
class WorkoutManager {
    constructor() {
        this.workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        this.editingWorkoutId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderWorkouts();
    }

    setupEventListeners() {
        // Workout form
        const workoutForm = document.getElementById('workoutForm');
        if (workoutForm) {
            workoutForm.addEventListener('submit', (e) => this.handleWorkoutSubmit(e));
        }

        // Duplicate workout button
        const duplicateBtn = document.getElementById('duplicateWorkoutBtn');
        if (duplicateBtn) {
            duplicateBtn.addEventListener('click', () => this.duplicateWorkout());
        }

        // Category filter
        document.addEventListener('click', (e) => {
            if (e.target.closest('.category-filter')) {
                const category = e.target.closest('.category-filter').dataset.category;
                this.filterByCategory(category);
            }
        });

        // Workout actions
        document.addEventListener('click', (e) => {
            const workoutAction = e.target.closest('.workout-action');
            if (workoutAction) {
                const action = workoutAction.dataset.action;
                const workoutId = workoutAction.dataset.workoutId;
                this.handleWorkoutAction(action, workoutId);
            }
        });
    }

    handleWorkoutSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const workout = {
            id: this.editingWorkoutId || window.fitTrackerApp.generateId(),
            name: document.getElementById('workoutName').value,
            category: document.getElementById('workoutCategory').value,
            date: document.getElementById('workoutDate').value,
            duration: parseInt(document.getElementById('workoutDuration').value),
            calories: parseInt(document.getElementById('workoutCalories').value),
            intensity: document.getElementById('workoutIntensity').value,
            notes: document.getElementById('workoutNotes').value,
            createdAt: this.editingWorkoutId ? this.workouts.find(w => w.id === this.editingWorkoutId)?.createdAt || Date.now() : Date.now()
        };

        if (this.editingWorkoutId) {
            // Update existing workout
            const index = this.workouts.findIndex(w => w.id === this.editingWorkoutId);
            if (index !== -1) {
                this.workouts[index] = workout;
            }
            window.fitTrackerApp.showToast('Workout updated successfully!', 'success');
        } else {
            // Add new workout
            this.workouts.push(workout);
            window.fitTrackerApp.showToast('Workout added successfully!', 'success');
            
            // Check for achievements
            this.checkWorkoutAchievements();
        }

        this.saveWorkouts();
        this.renderWorkouts();
        this.closeWorkoutModal();
        
        // Update dashboard
        if (window.fitTrackerApp.dashboard) {
            window.fitTrackerApp.dashboard.updateWidgetData();
        }
    }

    checkWorkoutAchievements() {
        const achievementsManager = window.fitTrackerApp.achievements;
        if (achievementsManager) {
            achievementsManager.checkAchievements('workout', this.workouts);
        }
    }

    duplicateWorkout() {
        if (!this.editingWorkoutId) return;
        
        const originalWorkout = this.workouts.find(w => w.id === this.editingWorkoutId);
        if (!originalWorkout) return;

        const duplicatedWorkout = {
            ...originalWorkout,
            id: window.fitTrackerApp.generateId(),
            name: originalWorkout.name + ' (Copy)',
            date: new Date().toISOString().split('T')[0],
            createdAt: Date.now()
        };

        this.workouts.push(duplicatedWorkout);
        this.saveWorkouts();
        this.renderWorkouts();
        
        window.fitTrackerApp.showToast('Workout duplicated successfully!', 'success');
        this.closeWorkoutModal();
    }

    handleWorkoutAction(action, workoutId) {
        switch (action) {
            case 'edit':
                this.editWorkout(workoutId);
                break;
            case 'delete':
                this.deleteWorkout(workoutId);
                break;
            case 'duplicate':
                this.duplicateFromExisting(workoutId);
                break;
            default:
                console.log('Unknown action:', action);
        }
    }

    editWorkout(workoutId) {
        const workout = this.workouts.find(w => w.id === workoutId);
        if (!workout) return;

        this.editingWorkoutId = workoutId;
        
        // Populate form
        document.getElementById('workoutName').value = workout.name;
        document.getElementById('workoutCategory').value = workout.category;
        document.getElementById('workoutDate').value = workout.date;
        document.getElementById('workoutDuration').value = workout.duration;
        document.getElementById('workoutCalories').value = workout.calories;
        document.getElementById('workoutIntensity').value = workout.intensity;
        document.getElementById('workoutNotes').value = workout.notes || '';

        // Show duplicate button
        document.getElementById('duplicateWorkoutBtn').classList.remove('hidden');

        // Open modal
        document.getElementById('workoutModal').classList.add('show');
    }

    deleteWorkout(workoutId) {
        if (confirm('Are you sure you want to delete this workout?')) {
            this.workouts = this.workouts.filter(w => w.id !== workoutId);
            this.saveWorkouts();
            this.renderWorkouts();
            window.fitTrackerApp.showToast('Workout deleted successfully!', 'success');
        }
    }

    duplicateFromExisting(workoutId) {
        const originalWorkout = this.workouts.find(w => w.id === workoutId);
        if (!originalWorkout) return;

        this.editingWorkoutId = workoutId;
        
        // Populate form with existing data
        document.getElementById('workoutName').value = originalWorkout.name + ' (Copy)';
        document.getElementById('workoutCategory').value = originalWorkout.category;
        document.getElementById('workoutDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('workoutDuration').value = originalWorkout.duration;
        document.getElementById('workoutCalories').value = originalWorkout.calories;
        document.getElementById('workoutIntensity').value = originalWorkout.intensity;
        document.getElementById('workoutNotes').value = originalWorkout.notes || '';

        // Hide duplicate button for new workouts
        document.getElementById('duplicateWorkoutBtn').classList.add('hidden');
        this.editingWorkoutId = null; // Reset to create new workout

        // Open modal
        document.getElementById('workoutModal').classList.add('show');
    }

    closeWorkoutModal() {
        document.getElementById('workoutModal').classList.remove('show');
        document.getElementById('workoutForm').reset();
        this.editingWorkoutId = null;
        document.getElementById('duplicateWorkoutBtn').classList.add('hidden');
    }

    renderWorkouts(filter = null) {
        const container = document.getElementById('workouts-container');
        if (!container) return;

        let filteredWorkouts = this.workouts;
        
        if (filter && filter.category) {
            filteredWorkouts = filteredWorkouts.filter(w => w.category === filter.category);
        }
        
        if (filter && filter.dateRange) {
            const now = new Date();
            const startDate = new Date();
            
            switch (filter.dateRange) {
                case 'week':
                    startDate.setDate(now.getDate() - 7);
                    break;
                case 'month':
                    startDate.setMonth(now.getMonth() - 1);
                    break;
                case 'year':
                    startDate.setFullYear(now.getFullYear() - 1);
                    break;
            }
            
            filteredWorkouts = filteredWorkouts.filter(w => new Date(w.date) >= startDate);
        }

        // Sort by date (newest first)
        filteredWorkouts.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (filteredWorkouts.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-dumbbell text-gray-400 text-4xl mb-4"></i>
                    <p class="text-gray-600 dark:text-gray-400">No workouts found</p>
                    <button class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition" onclick="window.fitTrackerApp.openWorkoutModal()">
                        <i class="fas fa-plus mr-2"></i>Add Workout
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="space-y-4">
                ${filteredWorkouts.map(workout => this.createWorkoutCard(workout)).join('')}
            </div>
        `;
    }

    createWorkoutCard(workout) {
        const intensityColors = {
            low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
            medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
            high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
        };

        const categoryIcons = {
            cardio: 'fa-heartbeat',
            strength: 'fa-dumbbell',
            yoga: 'fa-spa',
            stretching: 'fa-person-walking',
            sports: 'fa-basketball',
            other: 'fa-question'
        };

        return `
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex items-center space-x-3">
                        <div class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <i class="fas ${categoryIcons[workout.category] || 'fa-question'} text-blue-600 dark:text-blue-400 text-lg"></i>
                        </div>
                        <div>
                            <h4 class="font-semibold text-gray-900 dark:text-white">${workout.name}</h4>
                            <p class="text-sm text-gray-600 dark:text-gray-400">${window.fitTrackerApp.formatDate(workout.date)}</p>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="px-2 py-1 text-xs font-medium rounded-full ${intensityColors[workout.intensity]}">
                            ${workout.intensity.toUpperCase()}
                        </span>
                        <div class="relative">
                            <button class="text-gray-400 hover:text-gray-600 p-1" onclick="this.nextElementSibling.classList.toggle('hidden')">
                                <i class="fas fa-ellipsis-v"></i>
                            </button>
                            <div class="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hidden z-10">
                                <button class="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg workout-action" data-action="edit" data-workout-id="${workout.id}">
                                    <i class="fas fa-edit mr-2"></i>Edit
                                </button>
                                <button class="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 workout-action" data-action="duplicate" data-workout-id="${workout.id}">
                                    <i class="fas fa-copy mr-2"></i>Duplicate
                                </button>
                                <button class="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900 rounded-b-lg workout-action" data-action="delete" data-workout-id="${workout.id}">
                                    <i class="fas fa-trash mr-2"></i>Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mb-4">
                    <div class="text-center">
                        <div class="text-lg font-bold text-gray-900 dark:text-white">${workout.duration}</div>
                        <div class="text-xs text-gray-600 dark:text-gray-400">minutes</div>
                    </div>
                    <div class="text-center">
                        <div class="text-lg font-bold text-gray-900 dark:text-white">${workout.calories}</div>
                        <div class="text-xs text-gray-600 dark:text-gray-400">calories</div>
                    </div>
                    <div class="text-center">
                        <div class="text-lg font-bold text-gray-900 dark:text-white capitalize">${workout.category}</div>
                        <div class="text-xs text-gray-600 dark:text-gray-400">category</div>
                    </div>
                </div>
                
                ${workout.notes ? `
                    <div class="pt-4 border-t border-gray-200 dark:border-gray-700">
                        <p class="text-sm text-gray-600 dark:text-gray-400">${workout.notes}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    filterByCategory(category) {
        this.renderWorkouts({ category });
    }

    getWorkoutsByDateRange(range) {
        this.renderWorkouts({ dateRange: range });
    }

    getWorkoutStats() {
        const stats = {
            total: this.workouts.length,
            byCategory: {},
            totalDuration: 0,
            totalCalories: 0,
            averageDuration: 0,
            averageCalories: 0
        };

        this.workouts.forEach(workout => {
            // Count by category
            stats.byCategory[workout.category] = (stats.byCategory[workout.category] || 0) + 1;
            
            // Sum up totals
            stats.totalDuration += workout.duration;
            stats.totalCalories += workout.calories;
        });

        // Calculate averages
        if (stats.total > 0) {
            stats.averageDuration = Math.round(stats.totalDuration / stats.total);
            stats.averageCalories = Math.round(stats.totalCalories / stats.total);
        }

        return stats;
    }

    getWorkoutsByWeek() {
        const weeks = {};
        const now = new Date();
        
        this.workouts.forEach(workout => {
            const date = new Date(workout.date);
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay()); // Sunday
            
            const weekKey = weekStart.toISOString().split('T')[0];
            
            if (!weeks[weekKey]) {
                weeks[weekKey] = {
                    date: weekKey,
                    count: 0,
                    duration: 0,
                    calories: 0
                };
            }
            
            weeks[weekKey].count++;
            weeks[weekKey].duration += workout.duration;
            weeks[weekKey].calories += workout.calories;
        });

        return Object.values(weeks).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    saveWorkouts() {
        localStorage.setItem('workouts', JSON.stringify(this.workouts));
    }
}