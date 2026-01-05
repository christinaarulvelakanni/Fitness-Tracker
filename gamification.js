// FitTracker - Gamification and Achievements Module

class GamificationManager {
    constructor() {
        this.achievements = this.getDefaultAchievements();
        this.streaks = {
            current: 0,
            longest: 0,
            lastActivity: null
        };
        this.points = 0;
        this.level = 1;
        this.badges = [];
        
        this.loadProgress();
        this.setupEventListeners();
    }

    getDefaultAchievements() {
        return [
            {
                id: 'first_workout',
                name: 'First Steps',
                description: 'Complete your first workout',
                icon: 'fa-play-circle',
                category: 'workout',
                difficulty: 'easy',
                points: 10,
                unlocked: false,
                progress: 0,
                target: 1
            },
            {
                id: 'workout_streak_3',
                name: '3-Day Streak',
                description: 'Work out for 3 consecutive days',
                icon: 'fa-fire',
                category: 'streak',
                difficulty: 'easy',
                points: 25,
                unlocked: false,
                progress: 0,
                target: 3
            },
            {
                id: 'workout_streak_7',
                name: 'Week Warrior',
                description: 'Work out for 7 consecutive days',
                icon: 'fa-fire',
                category: 'streak',
                difficulty: 'medium',
                points: 50,
                unlocked: false,
                progress: 0,
                target: 7
            },
            {
                id: 'workout_streak_30',
                name: 'Monthly Master',
                description: 'Work out for 30 consecutive days',
                icon: 'fa-fire',
                category: 'streak',
                difficulty: 'hard',
                points: 100,
                unlocked: false,
                progress: 0,
                target: 30
            },
            {
                id: '10k_steps',
                name: '10K Steps Champion',
                description: 'Reach 10,000 steps in a day',
                icon: 'fa-shoe-prints',
                category: 'steps',
                difficulty: 'medium',
                points: 30,
                unlocked: false,
                progress: 0,
                target: 10000
            },
            {
                id: '5k_steps',
                name: '5K Steps',
                description: 'Reach 5,000 steps in a day',
                icon: 'fa-walking',
                category: 'steps',
                difficulty: 'easy',
                points: 15,
                unlocked: false,
                progress: 0,
                target: 5000
            },
            {
                id: 'water_goal',
                name: 'Hydration Hero',
                description: 'Meet your daily water intake goal',
                icon: 'fa-tint',
                category: 'water',
                difficulty: 'medium',
                points: 20,
                unlocked: false,
                progress: 0,
                target: 2000
            },
            {
                id: 'calorie_goal',
                name: 'Calorie Crusher',
                description: 'Burn your daily calorie goal',
                icon: 'fa-fire',
                category: 'calories',
                difficulty: 'medium',
                points: 40,
                unlocked: false,
                progress: 0,
                target: 500
            },
            {
                id: 'weight_loss_5kg',
                name: '5KG Down',
                description: 'Lose 5kg of body weight',
                icon: 'fa-weight',
                category: 'weight',
                difficulty: 'hard',
                points: 75,
                unlocked: false,
                progress: 0,
                target: 5
            },
            {
                id: 'bmi_healthy',
                name: 'Healthy BMI',
                description: 'Achieve a healthy BMI (18.5-24.9)',
                icon: 'fa-heart',
                category: 'health',
                difficulty: 'medium',
                points: 60,
                unlocked: false,
                progress: 0,
                target: 24.9
            },
            {
                id: 'cardio_master',
                name: 'Cardio Master',
                description: 'Complete 20 cardio workouts',
                icon: 'fa-running',
                category: 'workout',
                difficulty: 'medium',
                points: 45,
                unlocked: false,
                progress: 0,
                target: 20
            },
            {
                id: 'strength_builder',
                name: 'Strength Builder',
                description: 'Complete 15 strength training workouts',
                icon: 'fa-dumbbell',
                category: 'workout',
                difficulty: 'medium',
                points: 40,
                unlocked: false,
                progress: 0,
                target: 15
            },
            {
                id: 'yoga_flexible',
                name: 'Flexible Yogi',
                description: 'Complete 10 yoga sessions',
                icon: 'fa-spa',
                category: 'workout',
                difficulty: 'easy',
                points: 25,
                unlocked: false,
                progress: 0,
                target: 10
            },
            {
                id: 'early_bird',
                name: 'Early Bird',
                description: 'Complete a workout before 7 AM',
                icon: 'fa-sun',
                category: 'habit',
                difficulty: 'medium',
                points: 20,
                unlocked: false,
                progress: 0,
                target: 1
            },
            {
                id: 'night_owl',
                name: 'Night Owl',
                description: 'Complete a workout after 9 PM',
                icon: 'fa-moon',
                category: 'habit',
                difficulty: 'medium',
                points: 20,
                unlocked: false,
                progress: 0,
                target: 1
            },
            {
                id: 'weekend_warrior',
                name: 'Weekend Warrior',
                description: 'Complete workouts on both Saturday and Sunday',
                icon: 'fa-calendar-week',
                category: 'habit',
                difficulty: 'medium',
                points: 30,
                unlocked: false,
                progress: 0,
                target: 2
            },
            {
                id: 'variety_seeker',
                name: 'Variety Seeker',
                description: 'Complete workouts in all 4 categories',
                icon: 'fa-random',
                category: 'exploration',
                difficulty: 'medium',
                points: 35,
                unlocked: false,
                progress: 0,
                target: 4
            }
        ];
    }

    setupEventListeners() {
        // Listen for activity events
        document.addEventListener('workoutCompleted', (e) => {
            this.onWorkoutCompleted(e.detail);
        });

        document.addEventListener('stepsUpdated', (e) => {
            this.onStepsUpdated(e.detail);
        });

        document.addEventListener('waterLogged', (e) => {
            this.onWaterLogged(e.detail);
        });

        document.addEventListener('caloriesLogged', (e) => {
            this.onCaloriesLogged(e.detail);
        });
    }

    // Event handlers
    onWorkoutCompleted(workoutData) {
        this.checkWorkoutAchievements(workoutData);
        this.updateStreak();
        this.addPoints(10);
        this.checkLevelUp();
    }

    onStepsUpdated(stepsData) {
        this.checkStepAchievements(stepsData.steps);
        this.addPoints(1);
    }

    onWaterLogged(waterData) {
        this.checkWaterAchievements(waterData.amount);
        this.addPoints(2);
    }

    onCaloriesLogged(caloriesData) {
        this.checkCalorieAchievements(caloriesData.calories);
        this.addPoints(3);
    }

    // Achievement checking
    checkWorkoutAchievements(workoutData) {
        // First workout
        this.updateAchievementProgress('first_workout', 1);

        // Cardio master
        if (workoutData.category === 'cardio') {
            this.updateAchievementProgress('cardio_master', 1);
        }

        // Strength builder
        if (workoutData.category === 'strength') {
            this.updateAchievementProgress('strength_builder', 1);
        }

        // Yoga flexible
        if (workoutData.category === 'yoga') {
            this.updateAchievementProgress('yoga_flexible', 1);
        }

        // Time-based achievements
        const workoutTime = new Date(workoutData.date).getHours();
        if (workoutTime < 7) {
            this.unlockAchievement('early_bird');
        }
        if (workoutTime >= 21) {
            this.unlockAchievement('night_owl');
        }

        // Weekend warrior
        const workoutDay = new Date(workoutData.date).getDay();
        if (workoutDay === 0 || workoutDay === 6) { // Sunday or Saturday
            this.checkWeekendWarrior();
        }

        // Variety seeker
        this.checkVarietySeeker();
    }

    checkStepAchievements(steps) {
        if (steps >= 5000) {
            this.updateAchievementProgress('5k_steps', 1);
        }
        if (steps >= 10000) {
            this.unlockAchievement('10k_steps');
        }
    }

    checkWaterAchievements(waterAmount) {
        const currentWater = window.fitTracker?.activities?.water || 0;
        if (currentWater >= 2000) {
            this.unlockAchievement('water_goal');
        }
    }

    checkCalorieAchievements(calories) {
        const currentBurned = window.fitTracker?.activities?.caloriesBurned || 0;
        if (currentBurned >= 500) {
            this.unlockAchievement('calorie_goal');
        }
    }

    checkBMIAchievements() {
        const userProfile = window.fitTracker?.userProfile;
        if (!userProfile || !userProfile.bmi) return;

        const bmi = parseFloat(userProfile.bmi);
        if (bmi >= 18.5 && bmi <= 24.9) {
            this.unlockAchievement('bmi_healthy');
        }
    }

    checkWeightAchievements() {
        // This would require weight tracking over time
        // For now, we'll use the current weight as a placeholder
        const userProfile = window.fitTracker?.userProfile;
        if (!userProfile || !userProfile.weight) return;

        // Simulate 5kg weight loss (in a real app, you'd track weight history)
        const currentWeight = userProfile.weight;
        const startingWeight = currentWeight + 5; // Simulated starting weight
        const weightLoss = startingWeight - currentWeight;

        if (weightLoss >= 5) {
            this.unlockAchievement('weight_loss_5kg');
        }
    }

    checkWeekendWarrior() {
        const today = new Date();
        const saturday = new Date(today);
        saturday.setDate(today.getDate() - today.getDay() + 6);
        const sunday = new Date(saturday);
        sunday.setDate(saturday.getDate() + 1);

        const saturdayWorkouts = this.getWorkoutsForDate(saturday);
        const sundayWorkouts = this.getWorkoutsForDate(sunday);

        if (saturdayWorkouts.length > 0 && sundayWorkouts.length > 0) {
            this.unlockAchievement('weekend_warrior');
        }
    }

    checkVarietySeeker() {
        const categories = new Set();
        window.fitTracker?.workouts?.forEach(workout => {
            categories.add(workout.category);
        });

        if (categories.size >= 4) {
            this.unlockAchievement('variety_seeker');
        }
    }

    // Streak management
    updateStreak() {
        const today = new Date().toDateString();
        const lastActivity = this.streaks.lastActivity;

        if (lastActivity === today) {
            // Already worked out today, no change
            return;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (lastActivity === yesterday.toDateString()) {
            // Continue streak
            this.streaks.current++;
            this.streaks.lastActivity = today;
        } else {
            // Start new streak
            this.streaks.current = 1;
            this.streaks.lastActivity = today;
        }

        // Update longest streak
        if (this.streaks.current > this.streaks.longest) {
            this.streaks.longest = this.streaks.current;
        }

        // Check streak achievements
        this.updateAchievementProgress('workout_streak_3', this.streaks.current);
        this.updateAchievementProgress('workout_streak_7', this.streaks.current);
        this.updateAchievementProgress('workout_streak_30', this.streaks.current);

        this.saveProgress();
    }

    // Achievement progress management
    updateAchievementProgress(achievementId, progress) {
        const achievement = this.achievements.find(a => a.id === achievementId);
        if (!achievement || achievement.unlocked) return;

        achievement.progress = Math.min(progress, achievement.target);

        if (achievement.progress >= achievement.target) {
            this.unlockAchievement(achievementId);
        }
    }

    unlockAchievement(achievementId) {
        const achievement = this.achievements.find(a => a.id === achievementId);
        if (!achievement || achievement.unlocked) return;

        achievement.unlocked = true;
        this.addPoints(achievement.points);
        this.badges.push(achievement);

        // Show notification
        this.showAchievementNotification(achievement);

        // Save progress
        this.saveProgress();

        // Dispatch event
        document.dispatchEvent(new CustomEvent('achievementUnlocked', { 
            detail: achievement 
        }));
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-lg shadow-lg z-50 animate-bounce';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${achievement.icon} text-2xl mr-3"></i>
                <div>
                    <h4 class="font-bold">Achievement Unlocked!</h4>
                    <p class="text-sm">${achievement.name}</p>
                    <p class="text-xs opacity-90">+${achievement.points} points</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Remove after animation
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Points and level system
    addPoints(points) {
        this.points += points;
        this.checkLevelUp();
    }

    checkLevelUp() {
        const oldLevel = this.level;
        const newLevel = Math.floor(this.points / 100) + 1;

        if (newLevel > oldLevel) {
            this.level = newLevel;
            this.showLevelUpNotification(newLevel);
        }
    }

    showLevelUpNotification(level) {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-lg shadow-lg z-50 animate-pulse';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-level-up-alt text-2xl mr-3"></i>
                <div>
                    <h4 class="font-bold">Level Up!</h4>
                    <p class="text-sm">You reached Level ${level}</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Remove after animation
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Utility functions
    getWorkoutsForDate(date) {
        return window.fitTracker?.workouts?.filter(workout => {
            const workoutDate = new Date(workout.date);
            return workoutDate.toDateString() === date.toDateString();
        }) || [];
    }

    // Progress persistence
    saveProgress() {
        const progress = {
            achievements: this.achievements,
            streaks: this.streaks,
            points: this.points,
            level: this.level,
            badges: this.badges
        };

        localStorage.setItem('fitTracker_gamification', JSON.stringify(progress));
    }

    loadProgress() {
        const saved = localStorage.getItem('fitTracker_gamification');
        if (saved) {
            const progress = JSON.parse(saved);
            this.achievements = progress.achievements || this.achievements;
            this.streaks = progress.streaks || this.streaks;
            this.points = progress.points || 0;
            this.level = progress.level || 1;
            this.badges = progress.badges || [];
        }
    }

    // Render achievements
    renderAchievements() {
        const container = document.getElementById('achievementsList');
        if (!container) return;

        const unlockedAchievements = this.achievements.filter(a => a.unlocked);
        const lockedAchievements = this.achievements.filter(a => !a.unlocked);

        let html = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">';

        // Show unlocked achievements first
        unlockedAchievements.forEach(achievement => {
            html += this.renderAchievementCard(achievement, true);
        });

        // Show locked achievements
        lockedAchievements.slice(0, 4).forEach(achievement => {
            html += this.renderAchievementCard(achievement, false);
        });

        html += '</div>';

        // Add progress summary
        html += `
            <div class="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div class="flex justify-between items-center">
                    <div>
                        <h4 class="font-semibold text-gray-900 dark:text-white">Progress Summary</h4>
                        <p class="text-sm text-gray-600 dark:text-gray-400">
                            ${unlockedAchievements.length} of ${this.achievements.length} achievements unlocked
                        </p>
                    </div>
                    <div class="text-right">
                        <div class="text-2xl font-bold text-blue-600">${this.points}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">Points</div>
                    </div>
                    <div class="text-right">
                        <div class="text-2xl font-bold text-purple-600">Level ${this.level}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">Current Level</div>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    renderAchievementCard(achievement, unlocked) {
        const difficultyColors = {
            easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
            hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
        };

        const progressPercentage = achievement.target > 0 ? 
            Math.min((achievement.progress / achievement.target) * 100, 100) : 0;

        return `
            <div class="achievement-badge ${unlocked ? 'unlocked' : 'locked'} p-4 rounded-lg border-2 ${
                unlocked ? 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900 dark:to-orange-900' : 'border-gray-300 bg-gray-50 dark:bg-gray-800'
            }">
                <div class="text-center">
                    <i class="fas ${achievement.icon} text-3xl mb-2 ${unlocked ? 'text-yellow-600' : 'text-gray-400'}"></i>
                    <h5 class="font-semibold text-sm mb-1 ${unlocked ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}">${achievement.name}</h5>
                    <p class="text-xs ${unlocked ? 'text-gray-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-500'} mb-2">${achievement.description}</p>
                    
                    ${!unlocked ? `
                        <div class="mb-2">
                            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: ${progressPercentage}%"></div>
                            </div>
                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">${achievement.progress}/${achievement.target}</p>
                        </div>
                    ` : ''}
                    
                    <div class="flex justify-between items-center">
                        <span class="text-xs ${difficultyColors[achievement.difficulty]} px-2 py-1 rounded-full">
                            ${achievement.difficulty}
                        </span>
                        <span class="text-xs font-semibold ${unlocked ? 'text-yellow-600' : 'text-gray-500'}">
                            +${achievement.points}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    // Get current progress
    getProgress() {
        return {
            achievements: {
                total: this.achievements.length,
                unlocked: this.achievements.filter(a => a.unlocked).length
            },
            streaks: this.streaks,
            points: this.points,
            level: this.level,
            badges: this.badges,
            completionPercentage: (this.achievements.filter(a => a.unlocked).length / this.achievements.length) * 100
        };
    }
}

// Initialize gamification
document.addEventListener('DOMContentLoaded', () => {
    window.gamificationManager = new GamificationManager();
});