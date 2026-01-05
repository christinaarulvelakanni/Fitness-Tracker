// FitTracker - Health Calculators Module

class HealthCalculators {
    constructor() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // BMI Calculator
        const bmiForm = document.getElementById('bmiForm');
        if (bmiForm) {
            bmiForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculateBMI();
            });
        }

        // BMR Calculator
        const bmrForm = document.getElementById('bmrForm');
        if (bmrForm) {
            bmrForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculateBMR();
            });
        }
    }

    calculateBMI() {
        const height = parseFloat(document.getElementById('bmiHeight').value);
        const weight = parseFloat(document.getElementById('bmiWeight').value);

        if (!height || !weight || height <= 0 || weight <= 0) {
            this.showToast('Please enter valid height and weight values', 'error');
            return;
        }

        // BMI = weight (kg) / height (m)²
        const heightInMeters = height / 100;
        const bmi = weight / (heightInMeters * heightInMeters);
        const bmiValue = bmi.toFixed(1);

        // Determine BMI category
        let category, categoryClass, status;
        
        if (bmi < 18.5) {
            category = 'Underweight';
            categoryClass = 'text-blue-600';
            status = 'You may need to gain weight. Consult with a healthcare provider.';
        } else if (bmi < 25) {
            category = 'Normal Weight';
            categoryClass = 'text-green-600';
            status = 'Great! You have a healthy weight.';
        } else if (bmi < 30) {
            category = 'Overweight';
            categoryClass = 'text-yellow-600';
            status = 'You may benefit from losing some weight through diet and exercise.';
        } else {
            category = 'Obese';
            categoryClass = 'text-red-600';
            status = 'It is recommended to consult with a healthcare provider for guidance.';
        }

        // Display results
        const resultDiv = document.getElementById('bmiResult');
        const valueElement = document.getElementById('bmiValue');
        const categoryElement = document.getElementById('bmiCategory');
        const statusElement = document.getElementById('bmiStatus');

        if (valueElement) valueElement.textContent = bmiValue;
        if (categoryElement) {
            categoryElement.textContent = category;
            categoryElement.className = `text-lg font-semibold mb-2 ${categoryClass}`;
        }
        if (statusElement) statusElement.textContent = status;

        resultDiv.classList.remove('hidden');

        // Save to user profile if available
        if (window.fitTracker && window.fitTracker.userProfile) {
            window.fitTracker.userProfile.bmi = bmiValue;
            window.fitTracker.userProfile.bmiCategory = category;
            window.fitTracker.saveData();
        }

        this.showToast(`BMI calculated: ${bmiValue} (${category})`, 'success');
    }

    calculateBMR() {
        const age = parseInt(document.getElementById('bmrAge').value);
        const gender = document.getElementById('bmrGender').value;
        const activityLevel = parseFloat(document.getElementById('bmrActivity').value);
        const height = window.fitTracker?.userProfile?.height || 170;
        const weight = window.fitTracker?.userProfile?.weight || 70;

        if (!age || !gender || age <= 0) {
            this.showToast('Please enter valid age and gender', 'error');
            return;
        }

        // BMR Calculation using Mifflin-St Jeor Equation
        let bmr;
        if (gender === 'male') {
            bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
        } else {
            bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
        }

        // Calculate daily calorie needs based on activity level
        const dailyCalories = bmr * activityLevel;

        // Display results
        const resultDiv = document.getElementById('bmrResult');
        const valueElement = document.getElementById('bmrValue');

        if (valueElement) {
            valueElement.innerHTML = `
                <div class="text-2xl font-bold text-gray-900 dark:text-white">${Math.round(dailyCalories)}</div>
                <div class="text-sm text-gray-600 dark:text-gray-400">calories/day</div>
            `;
        }

        resultDiv.classList.remove('hidden');

        // Save to user profile if available
        if (window.fitTracker && window.fitTracker.userProfile) {
            window.fitTracker.userProfile.bmr = Math.round(bmr);
            window.fitTracker.userProfile.dailyCalories = Math.round(dailyCalories);
            window.fitTracker.saveData();
        }

        this.showToast(`Daily calorie needs: ${Math.round(dailyCalories)} cal/day`, 'success');
    }

    // Additional Calculators
    calculateBodyFat(age, gender, height, weight, neck, waist, hip = null) {
        // US Navy Body Fat Formula
        let bodyFat;
        
        if (gender === 'male') {
            bodyFat = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(height) + 36.76;
        } else {
            bodyFat = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(height) - 78.387;
        }

        return Math.max(0, Math.min(50, bodyFat)); // Clamp between 0-50%
    }

    calculateIdealWeight(height, gender) {
        // Based on BMI of 22 (middle of healthy range)
        const heightInMeters = height / 100;
        const idealWeight = 22 * (heightInMeters * heightInMeters);
        
        return {
            min: Math.round(idealWeight * 0.9),
            max: Math.round(idealWeight * 1.1),
            ideal: Math.round(idealWeight)
        };
    }

    calculateDailyWater(weight, activityLevel, climate = 'moderate') {
        // Base water need: 35ml per kg of body weight
        let waterNeed = weight * 35;

        // Adjust for activity level
        if (activityLevel === 'high') {
            waterNeed *= 1.5;
        } else if (activityLevel === 'medium') {
            waterNeed *= 1.2;
        }

        // Adjust for climate
        if (climate === 'hot') {
            waterNeed *= 1.3;
        } else if (climate === 'cold') {
            waterNeed *= 0.9;
        }

        return Math.round(waterNeed);
    }

    calculateMacronutrients(dailyCalories, goal = 'maintain') {
        let proteinPercent, carbPercent, fatPercent;

        switch (goal) {
            case 'weight_loss':
                proteinPercent = 0.35;
                carbPercent = 0.35;
                fatPercent = 0.30;
                break;
            case 'muscle_gain':
                proteinPercent = 0.40;
                carbPercent = 0.40;
                fatPercent = 0.20;
                break;
            case 'endurance':
                proteinPercent = 0.25;
                carbPercent = 0.55;
                fatPercent = 0.20;
                break;
            default: // maintain
                proteinPercent = 0.30;
                carbPercent = 0.40;
                fatPercent = 0.30;
        }

        const proteinCalories = dailyCalories * proteinPercent;
        const carbCalories = dailyCalories * carbPercent;
        const fatCalories = dailyCalories * fatPercent;

        return {
            protein: Math.round(proteinCalories / 4), // 4 cal per gram
            carbs: Math.round(carbCalories / 4),     // 4 cal per gram
            fat: Math.round(fatCalories / 9),        // 9 cal per gram
            percentages: {
                protein: Math.round(proteinPercent * 100),
                carbs: Math.round(carbPercent * 100),
                fat: Math.round(fatPercent * 100)
            }
        };
    }

    calculateTargetHeartRate(age) {
        const maxHR = 220 - age;
        return {
            fatBurn: Math.round(maxHR * 0.6),
            cardio: Math.round(maxHR * 0.75),
            peak: Math.round(maxHR * 0.85),
            max: maxHR
        };
    }

    // Utility function to show toast notifications
    showToast(message, type = 'info') {
        if (window.fitTracker && window.fitTracker.showToast) {
            window.fitTracker.showToast(message, type);
        } else {
            // Fallback to browser alert
            alert(message);
        }
    }
}

// Initialize calculators when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.healthCalculators = new HealthCalculators();
});

// Global functions for HTML onclick handlers
function calculateBMI() {
    if (window.healthCalculators) {
        window.healthCalculators.calculateBMI();
    }
}

function calculateBMR() {
    if (window.healthCalculators) {
        window.healthCalculators.calculateBMR();
    }
}