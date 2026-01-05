// FitTracker - Main Application JavaScript

class FitTracker {
    constructor() {
        this.currentSection = 'dashboard';
        this.userProfile = {};
        this.workouts = [];
        this.activities = {
            steps: 0,
            caloriesBurned: 0,
            caloriesConsumed: 0,
            water: 0
        };
        this.goals = {
            steps: 10000,
            calories: 2000,
            water: 2000
        };
        this.achievements = [];
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.updateDashboard();
        this.checkAchievements();
        this.setupTheme();
        this.setupLanguage();
    }

    // Data Management
    loadData() {
        const saved = localStorage.getItem('fitTracker');
        if (saved) {
            const data = JSON.parse(saved);
            this.userProfile = data.userProfile || {};
            this.workouts = data.workouts || [];
            this.activities = data.activities || this.activities;
            this.goals = data.goals || this.goals;
            this.achievements = data.achievements || [];
        }
    }

    saveData() {
        const data = {
            userProfile: this.userProfile,
            workouts: this.workouts,
            activities: this.activities,
            goals: this.goals,
            achievements: this.achievements
        };
        localStorage.setItem('fitTracker', JSON.stringify(data));
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });

        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Profile Button
        document.getElementById('profileBtn').addEventListener('click', () => {
            this.openProfileModal();
        });

        // Language Toggle
        document.getElementById('languageToggle').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // Quick Action Buttons
        document.querySelectorAll('[onclick^="open"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
            });
        });
    }

    // Navigation
    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        this.currentSection = sectionName;

        // Initialize section-specific functionality
        switch(sectionName) {
            case 'workouts':
                this.renderWorkouts();
                break;
            case 'tracking':
                this.updateTrackingDisplay();
                break;
            case 'calculators':
                this.setupCalculators();
                break;
            case 'progress':
                this.updateCharts();
                this.renderAchievements();
                break;
        }
    }

    // Theme Management
    setupTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
        this.updateThemeIcon();
    }

    toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const moonIcon = document.querySelector('.fa-moon').parentElement;
        const sunIcon = document.querySelector('.fa-sun').parentElement;
        
        if (document.documentElement.classList.contains('dark')) {
            moonIcon.classList.remove('hidden');
            sunIcon.classList.add('hidden');
        } else {
            moonIcon.classList.add('hidden');
            sunIcon.classList.remove('hidden');
        }
    }

    // Language Management
    setupLanguage() {
        const savedLang = localStorage.getItem('language') || 'en';
        document.getElementById('languageToggle').value = savedLang;
        this.changeLanguage(savedLang);
    }

    changeLanguage(lang) {
        localStorage.setItem('language', lang);
        // Update UI text based on language
        this.updateUIText(lang);
    }

    updateUIText(lang) {
        // This is a simplified version - in a real app, you'd have translation files
        const texts = {
            en: {
                welcome: 'Welcome back!',
                dashboard: 'Dashboard',
                workouts: 'Workouts',
                tracking: 'Tracking',
                calculators: 'Calculators',
                progress: 'Progress'
            },
            es: {
                welcome: '¡Bienvenido!',
                dashboard: 'Panel',
                workouts: 'Ejercicios',
                tracking: 'Seguimiento',
                calculators: 'Calculadoras',
                progress: 'Progreso'
            },
            fr: {
                welcome: 'Bon retour!',
                dashboard: 'Tableau',
                workouts: 'Entraînements',
                tracking: 'Suivi',
                calculators: 'Calculateurs',
                progress: 'Progrès'
            }
        };

        const currentTexts = texts[lang] || texts.en;
        
        // Update text content
        const welcomeElement = document.querySelector('#dashboard h2');
        if (welcomeElement) {
            welcomeElement.textContent = currentTexts.welcome;
        }
    }

    // Dashboard Updates
    updateDashboard() {
        this.updateSummaryCards();
        this.updateWeeklyProgress();
    }

    updateSummaryCards() {
        // Update calories burned
        const caloriesElement = document.getElementById('caloriesBurned');
        if (caloriesElement) {
            caloriesElement.textContent = this.activities.caloriesBurned;
            const progress = (this.activities.caloriesBurned / this.goals.calories) * 100;
            document.getElementById('caloriesProgress').style.width = `${Math.min(progress, 100)}%`;
        }

        // Update steps
        const stepsElement = document.getElementById('stepsToday');
        if (stepsElement) {
            stepsElement.textContent = this.activities.steps;
            const progress = (this.activities.steps / this.goals.steps) * 100;
            document.getElementById('stepsProgress').style.width = `${Math.min(progress, 100)}%`;
        }

        // Update water intake
        const waterElement = document.getElementById('waterIntake');
        if (waterElement) {
            waterElement.textContent = `${this.activities.water} ml`;
            const progress = (this.activities.water / this.goals.water) * 100;
            document.getElementById('waterProgress').style.width = `${Math.min(progress, 100)}%`;
        }

        // Update workouts
        const workoutsElement = document.getElementById('workoutsToday');
        if (workoutsElement) {
            const todayWorkouts = this.workouts.filter(w => {
                const workoutDate = new Date(w.date).toDateString();
                const today = new Date().toDateString();
                return workoutDate === today;
            }).length;
            workoutsElement.textContent = todayWorkouts;
            document.getElementById('workoutProgress').style.width = `${Math.min(todayWorkouts * 20, 100)}%`;
        }
    }

    updateWeeklyProgress() {
        const weeklyProgress = document.getElementById('weeklyProgress');
        if (!weeklyProgress) return;

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay() + 1);

        let html = '';
        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            
            const dayWorkouts = this.workouts.filter(w => {
                const workoutDate = new Date(w.date).toDateString();
                return workoutDate === date.toDateString();
            });

            const totalDuration = dayWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0);
            const maxDuration = 120; // Max expected duration for 100%
            const height = Math.min((totalDuration / maxDuration) * 100, 100);

            html += `
                <div class="text-center">
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-lg h-20 mb-2 flex items-end justify-center">
                        <div class="bg-blue-600 rounded-lg w-full mx-1" style="height: ${height}%"></div>
                    </div>
                    <p class="text-xs text-gray-600 dark:text-gray-400">${days[i]}</p>
                </div>
            `;
        }

        weeklyProgress.innerHTML = html;
    }

    // Workout Management
    renderWorkouts(category = 'all') {
        const workoutsList = document.getElementById('workoutsList');
        const emptyWorkouts = document.getElementById('emptyWorkouts');
        
        if (!workoutsList) return;

        const filteredWorkouts = category === 'all' 
            ? this.workouts 
            : this.workouts.filter(w => w.category === category);

        if (filteredWorkouts.length === 0) {
            workoutsList.innerHTML = '';
            emptyWorkouts.classList.remove('hidden');
            return;
        }

        emptyWorkouts.classList.add('hidden');

        workoutsList.innerHTML = filteredWorkouts.map(workout => `
            <div class="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="text-lg font-semibold text-gray-900 dark:text-white">${workout.name}</h4>
                        <p class="text-sm text-gray-600 dark:text-gray-400">
                            <i class="fas fa-tag mr-1"></i>${this.capitalizeFirst(workout.category)}
                        </p>
                    </div>
                    <div class="flex space-x-2">
                        <button onclick="fitTracker.editWorkout('${workout.id}')" class="text-blue-600 hover:text-blue-800">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="fitTracker.deleteWorkout('${workout.id}')" class="text-red-600 hover:text-red-800">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div class="text-center">
                        <p class="text-2xl font-bold text-orange-600">${workout.duration}</p>
                        <p class="text-xs text-gray-600 dark:text-gray-400">minutes</p>
                    </div>
                    <div class="text-center">
                        <p class="text-2xl font-bold text-red-600">${workout.calories}</p>
                        <p class="text-xs text-gray-600 dark:text-gray-400">calories</p>
                    </div>
                </div>
                
                ${workout.notes ? `<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">${workout.notes}</p>` : ''}
                
                <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500 dark:text-gray-500">${new Date(workout.date).toLocaleDateString()}</span>
                    <button onclick="fitTracker.duplicateWorkout('${workout.id}')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    openWorkoutModal() {
        document.getElementById('workoutModal').classList.add('show');
        document.getElementById('workoutForm').reset();
        document.getElementById('duplicateWorkoutBtn').classList.add('hidden');
    }

    closeWorkoutModal() {
        document.getElementById('workoutModal').classList.remove('show');
    }

    editWorkout(id) {
        const workout = this.workouts.find(w => w.id === id);
        if (!workout) return;

        document.getElementById('workoutName').value = workout.name;
        document.getElementById('workoutCategory').value = workout.category;
        document.getElementById('workoutDuration').value = workout.duration;
        document.getElementById('workoutCalories').value = workout.calories;
        document.getElementById('workoutNotes').value = workout.notes || '';

        document.getElementById('workoutModal').classList.add('show');
        document.getElementById('duplicateWorkoutBtn').classList.remove('hidden');
        
        // Change form submission to update instead of create
        const form = document.getElementById('workoutForm');
        form.onsubmit = (e) => {
            e.preventDefault();
            this.updateWorkout(id);
        };
    }

    deleteWorkout(id) {
        if (confirm('Are you sure you want to delete this workout?')) {
            this.workouts = this.workouts.filter(w => w.id !== id);
            this.saveData();
            this.renderWorkouts();
            this.updateDashboard();
            this.showToast('Workout deleted successfully!', 'success');
        }
    }

    duplicateWorkout(id) {
        const workout = this.workouts.find(w => w.id === id);
        if (!workout) return;

        const newWorkout = {
            ...workout,
            id: Date.now().toString(),
            name: `${workout.name} (Copy)`,
            date: new Date().toISOString().split('T')[0]
        };

        this.workouts.push(newWorkout);
        this.saveData();
        this.renderWorkouts();
        this.showToast('Workout duplicated successfully!', 'success');
    }

    closeWorkoutModal() {
        document.getElementById('workoutModal').classList.remove('show');
    }

    editWorkout(id) {
        const workout = this.workouts.find(w => w.id === id);
        if (!workout) return;

        document.getElementById('workoutName').value = workout.name;
        document.getElementById('workoutCategory').value = workout.category;
        document.getElementById('workoutDuration').value = workout.duration;
        document.getElementById('workoutCalories').value = workout.calories;
        document.getElementById('workoutNotes').value = workout.notes || '';

        document.getElementById('workoutModal').classList.add('show');
        document.getElementById('duplicateWorkoutBtn').classList.remove('hidden');
        
        // Change form submission to update instead of create
        const form = document.getElementById('workoutForm');
        form.onsubmit = (e) => {
            e.preventDefault();
            this.updateWorkout(id);
        };
    }

    deleteWorkout(id) {
        if (confirm('Are you sure you want to delete this workout?')) {
            this.workouts = this.workouts.filter(w => w.id !== id);
            this.saveData();
            this.renderWorkouts();
            this.updateDashboard();
            this.showToast('Workout deleted successfully!', 'success');
        }
    }

    duplicateWorkout(id) {
        const workout = this.workouts.find(w => w.id === id);
        if (!workout) return;

        const newWorkout = {
            ...workout,
            id: Date.now().toString(),
            name: `${workout.name} (Copy)`,
            date: new Date().toISOString().split('T')[0]
        };

        this.workouts.push(newWorkout);
        this.saveData();
        this.renderWorkouts();
        this.showToast('Workout duplicated successfully!', 'success');
    }

    updateWorkout(id) {
        const workoutIndex = this.workouts.findIndex(w => w.id === id);
        if (workoutIndex === -1) return;

        this.workouts[workoutIndex] = {
            ...this.workouts[workoutIndex],
            name: document.getElementById('workoutName').value,
            category: document.getElementById('workoutCategory').value,
            duration: parseInt(document.getElementById('workoutDuration').value),
            calories: parseInt(document.getElementById('workoutCalories').value),
            notes: document.getElementById('workoutNotes').value
        };

        this.saveData();
        this.renderWorkouts();
        this.closeWorkoutModal();
        this.updateDashboard();
        this.showToast('Workout updated successfully!', 'success');
    }

    // Profile Management
    openProfileModal() {
        const modal = document.getElementById('profileModal');
        if (!modal) return;

        // Populate form with current data
        document.getElementById('profileAge').value = this.userProfile.age || '';
        document.getElementById('profileGender').value = this.userProfile.gender || '';
        document.getElementById('profileHeight').value = this.userProfile.height || '';
        document.getElementById('profileWeight').value = this.userProfile.weight || '';
        document.getElementById('profileGoal').value = this.userProfile.goal || '';

        modal.classList.add('show');
    }

    closeProfileModal() {
        document.getElementById('profileModal').classList.remove('show');
    }

    // Utility Functions
    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Remove after delay
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // Initialize on page load
    checkAchievements() {
        // This will be implemented in the gamification module
        console.log('Checking achievements...');
    }

    setupCalculators() {
        // This will be implemented in the calculators module
        console.log('Setting up calculators...');
    }

    updateCharts() {
        // This will be implemented in the charts module
        console.log('Updating charts...');
    }

    renderAchievements() {
        // This will be implemented in the gamification module
        console.log('Rendering achievements...');
    }

    updateTrackingDisplay() {
        // This will be implemented in the tracking module
        console.log('Updating tracking display...');
    }
}

// Global functions for HTML onclick handlers
function showSection(section) {
    window.fitTracker.showSection(section);
}

function openWorkoutModal() {
    window.fitTracker.openWorkoutModal();
}

function closeWorkoutModal() {
    window.fitTracker.closeWorkoutModal();
}

function openProfileModal() {
    window.fitTracker.openProfileModal();
}

function closeProfileModal() {
    window.fitTracker.closeProfileModal();
}

function openWaterModal() {
    document.getElementById('waterModal').classList.add('show');
}

function closeWaterModal() {
    document.getElementById('waterModal').classList.remove('show');
}

function openStepsModal() {
    document.getElementById('stepsModal').classList.add('show');
}

function closeStepsModal() {
    document.getElementById('stepsModal').classList.remove('show');
}

function openCaloriesModal(type) {
    // This will be implemented in the tracking module
    console.log('Opening calories modal for:', type);
}

function addWater() {
    window.fitTracker.activities.water += 250;
    window.fitTracker.saveData();
    window.fitTracker.updateDashboard();
    
    const currentWater = document.getElementById('currentWater');
    if (currentWater) {
        currentWater.textContent = `Current: ${window.fitTracker.activities.water} ml`;
    }
    
    window.fitTracker.showToast('Water intake logged!', 'success');
}

function clearData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        localStorage.removeItem('fitTracker');
        location.reload();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fitTracker = new FitTracker();
    
    // Setup workout form submission
    const workoutForm = document.getElementById('workoutForm');
    if (workoutForm) {
        workoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const workout = {
                id: Date.now().toString(),
                name: document.getElementById('workoutName').value,
                category: document.getElementById('workoutCategory').value,
                duration: parseInt(document.getElementById('workoutDuration').value),
                calories: parseInt(document.getElementById('workoutCalories').value),
                notes: document.getElementById('workoutNotes').value,
                date: new Date().toISOString().split('T')[0]
            };

            window.fitTracker.workouts.push(workout);
            window.fitTracker.saveData();
            window.fitTracker.renderWorkouts();
            window.fitTracker.closeWorkoutModal();
            window.fitTracker.updateDashboard();
            window.fitTracker.showToast('Workout added successfully!', 'success');
        });
    }

    // Setup profile form submission
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            window.fitTracker.userProfile = {
                age: parseInt(document.getElementById('profileAge').value),
                gender: document.getElementById('profileGender').value,
                height: parseInt(document.getElementById('profileHeight').value),
                weight: parseFloat(document.getElementById('profileWeight').value),
                goal: document.getElementById('profileGoal').value
            };

            window.fitTracker.saveData();
            window.fitTracker.closeProfileModal();
            window.fitTracker.showToast('Profile updated successfully!', 'success');
        });
    }
});