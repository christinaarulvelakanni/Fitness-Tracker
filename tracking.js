// FitTracker - Activity Tracking Module

class ActivityTracker {
    constructor() {
        this.setupEventListeners();
        this.updateDisplay();
    }

    setupEventListeners() {
        // Steps form
        const stepsForm = document.getElementById('stepsForm');
        if (stepsForm) {
            stepsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateSteps();
            });
        }

        // Water buttons
        document.querySelectorAll('.water-amount-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.dataset.amount);
                this.addWater(amount);
            });
        });

        // Reset water button
        const resetWaterBtn = document.getElementById('resetWaterBtn');
        if (resetWaterBtn) {
            resetWaterBtn.addEventListener('click', () => {
                this.resetWater();
            });
        }

        // Calorie logging buttons
        document.querySelectorAll('[onclick*="openCaloriesModal"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const type = btn.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.openCaloriesModal(type);
            });
        });
    }

    updateDisplay() {
        this.updateStepsDisplay();
        this.updateCaloriesDisplay();
        this.updateWaterDisplay();
    }

    updateStepsDisplay() {
        const stepsInput = document.getElementById('stepsInput');
        const stepsProgressBar = document.getElementById('stepsProgressBar');
        const stepsProgressText = document.getElementById('stepsProgressText');
        const stepGoalInput = document.getElementById('stepGoal');

        if (!window.fitTracker) return;

        const currentSteps = window.fitTracker.activities.steps;
        const goal = window.fitTracker.goals.steps;
        const progress = Math.min((currentSteps / goal) * 100, 100);

        if (stepsInput) stepsInput.value = currentSteps;
        if (stepsProgressBar) stepsProgressBar.style.width = `${progress}%`;
        if (stepsProgressText) stepsProgressText.textContent = `${currentSteps} / ${goal}`;
        if (stepGoalInput) stepGoalInput.value = goal;

        // Update step goal when changed
        if (stepGoalInput) {
            stepGoalInput.addEventListener('change', () => {
                window.fitTracker.goals.steps = parseInt(stepGoalInput.value);
                window.fitTracker.saveData();
                this.updateStepsDisplay();
                this.showToast('Step goal updated!', 'success');
            });
        }
    }

    updateSteps() {
        const stepsInput = document.getElementById('stepsInput');
        if (!stepsInput || !window.fitTracker) return;

        const newSteps = parseInt(stepsInput.value);
        if (isNaN(newSteps) || newSteps < 0) {
            this.showToast('Please enter a valid step count', 'error');
            return;
        }

        window.fitTracker.activities.steps = newSteps;
        window.fitTracker.saveData();
        this.updateStepsDisplay();
        this.closeStepsModal();
        this.showToast(`Steps updated to ${newSteps.toLocaleString()}!`, 'success');

        // Check for step achievements
        this.checkStepAchievements(newSteps);
    }

    updateCaloriesDisplay() {
        const caloriesBurnedDisplay = document.getElementById('caloriesBurnedDisplay');
        const caloriesConsumedDisplay = document.getElementById('caloriesConsumedDisplay');
        const netCaloriesElement = document.getElementById('netCalories');

        if (!window.fitTracker) return;

        const burned = window.fitTracker.activities.caloriesBurned;
        const consumed = window.fitTracker.activities.caloriesConsumed;
        const net = burned - consumed;

        if (caloriesBurnedDisplay) caloriesBurnedDisplay.textContent = burned;
        if (caloriesConsumedDisplay) caloriesConsumedDisplay.textContent = consumed;
        
        if (netCaloriesElement) {
            const netText = net >= 0 ? `Net: +${net} cal` : `Net: ${net} cal`;
            const netColor = net > 0 ? 'text-green-600' : net < 0 ? 'text-red-600' : 'text-gray-600';
            netCaloriesElement.innerHTML = `<span class="${netColor}">${netText}</span>`;
        }
    }

    openCaloriesModal(type) {
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                        Log ${type === 'burned' ? 'Calories Burned' : 'Calories Consumed'}
                    </h3>
                    <button onclick="this.closest('.modal').remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <form class="space-y-4" onsubmit="window.activityTracker.logCalories(event, '${type}')">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Calories</label>
                        <input type="number" id="caloriesInput" required min="1" 
                               class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description (optional)</label>
                        <input type="text" id="caloriesDescription" 
                               class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                               placeholder="e.g., Breakfast, Running, etc.">
                    </div>
                    <div class="flex gap-4">
                        <button type="submit" class="flex-1 bg-${type === 'burned' ? 'orange' : 'green'}-600 hover:bg-${type === 'burned' ? 'orange' : 'green'}-700 text-white py-2 rounded-lg">
                            Log ${type === 'burned' ? 'Burned' : 'Consumed'}
                        </button>
                        <button type="button" onclick="this.closest('.modal').remove()" class="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-lg">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
    }

    logCalories(event, type) {
        event.preventDefault();
        if (!window.fitTracker) return;

        const calories = parseInt(document.getElementById('caloriesInput').value);
        const description = document.getElementById('caloriesDescription').value;

        if (isNaN(calories) || calories <= 0) {
            this.showToast('Please enter valid calories', 'error');
            return;
        }

        if (type === 'burned') {
            window.fitTracker.activities.caloriesBurned += calories;
        } else {
            window.fitTracker.activities.caloriesConsumed += calories;
        }

        window.fitTracker.saveData();
        this.updateCaloriesDisplay();
        this.closeCaloriesModal();
        this.showToast(`${calories} calories ${type === 'burned' ? 'burned' : 'consumed'} logged!`, 'success');
    }

    closeCaloriesModal() {
        const modal = document.querySelector('.modal.show');
        if (modal) {
            modal.remove();
        }
    }

    updateWaterDisplay() {
        const currentWater = document.getElementById('currentWater');
        const waterProgress = document.getElementById('waterProgress');

        if (!window.fitTracker) return;

        const current = window.fitTracker.activities.water;
        const goal = window.fitTracker.goals.water;
        const progress = Math.min((current / goal) * 100, 100);

        if (currentWater) currentWater.textContent = `Current: ${current} ml`;
        if (waterProgress) waterProgress.style.width = `${progress}%`;
    }

    addWater(amount) {
        if (!window.fitTracker) return;

        window.fitTracker.activities.water += amount;
        window.fitTracker.saveData();
        this.updateWaterDisplay();
        this.showToast(`Added ${amount}ml of water!`, 'success');

        // Add water animation
        const waterButtons = document.querySelectorAll('.water-amount-btn');
        waterButtons.forEach(btn => {
            if (parseInt(btn.dataset.amount) === amount) {
                btn.classList.add('water-drop');
                setTimeout(() => btn.classList.remove('water-drop'), 600);
            }
        });

        // Check for water achievements
        this.checkWaterAchievements(window.fitTracker.activities.water);
    }

    resetWater() {
        if (!window.fitTracker) return;

        if (confirm('Reset today\'s water intake to zero?')) {
            window.fitTracker.activities.water = 0;
            window.fitTracker.saveData();
            this.updateWaterDisplay();
            this.showToast('Water intake reset!', 'info');
        }
    }

    closeStepsModal() {
        const modal = document.getElementById('stepsModal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    closeWaterModal() {
        const modal = document.getElementById('waterModal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    // Achievement checking
    checkStepAchievements(steps) {
        if (!window.fitTracker) return;

        const achievements = [];

        if (steps >= 10000 && !this.hasAchievement('10k_steps')) {
            achievements.push({ id: '10k_steps', name: '10K Steps Champion', icon: 'fa-trophy' });
        }

        if (steps >= 5000 && !this.hasAchievement('5k_steps')) {
            achievements.push({ id: '5k_steps', name: '5K Steps', icon: 'fa-medal' });
        }

        achievements.forEach(achievement => {
            this.unlockAchievement(achievement);
        });
    }

    checkWaterAchievements(water) {
        if (!window.fitTracker) return;

        const achievements = [];

        if (water >= 2000 && !this.hasAchievement('water_goal')) {
            achievements.push({ id: 'water_goal', name: 'Hydration Hero', icon: 'fa-tint' });
        }

        achievements.forEach(achievement => {
            this.unlockAchievement(achievement);
        });
    }

    hasAchievement(achievementId) {
        return window.fitTracker.achievements.some(a => a.id === achievementId);
    }

    unlockAchievement(achievement) {
        if (!this.hasAchievement(achievement.id)) {
            window.fitTracker.achievements.push(achievement);
            window.fitTracker.saveData();
            this.showToast(`Achievement unlocked: ${achievement.name}!`, 'success');
        }
    }

    // Weekly activity summary
    getWeeklySummary() {
        if (!window.fitTracker) return {};

        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());

        const weekData = {
            steps: 0,
            caloriesBurned: 0,
            caloriesConsumed: 0,
            water: 0,
            workouts: 0
        };

        // Sum up daily activities for the week
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(weekStart.getDate() + i);
            
            // This is a simplified version - in a real app, you'd have daily records
            if (i === today.getDay()) {
                weekData.steps = window.fitTracker.activities.steps;
                weekData.caloriesBurned = window.fitTracker.activities.caloriesBurned;
                weekData.caloriesConsumed = window.fitTracker.activities.caloriesConsumed;
                weekData.water = window.fitTracker.activities.water;
            }
        }

        // Count workouts for the week
        weekData.workouts = window.fitTracker.workouts.filter(w => {
            const workoutDate = new Date(w.date);
            return workoutDate >= weekStart && workoutDate <= today;
        }).length;

        return weekData;
    }

    // Utility functions
    showToast(message, type = 'info') {
        if (window.fitTracker && window.fitTracker.showToast) {
            window.fitTracker.showToast(message, type);
        } else {
            alert(message);
        }
    }
}

// Global functions for HTML onclick handlers
function addWater(amount) {
    if (window.activityTracker) {
        window.activityTracker.addWater(amount);
    }
}

function resetWater() {
    if (window.activityTracker) {
        window.activityTracker.resetWater();
    }
}

function updateSteps() {
    if (window.activityTracker) {
        window.activityTracker.updateSteps();
    }
}

// Initialize activity tracker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.activityTracker = new ActivityTracker();
});