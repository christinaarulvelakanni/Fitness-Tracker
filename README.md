# FitTracker - Personal Fitness Companion

A comprehensive, feature-rich fitness tracking web application built with vanilla JavaScript, HTML, and CSS. Track your workouts, monitor your health metrics, and achieve your fitness goals with an intuitive and responsive interface.

## 🌟 Features

### ✅ Personalization
- **User Profile**: Age, height, weight, and fitness goal management
- **Fitness Goals**: Weight loss, muscle gain, maintain fitness
- **Theme Switch**: Light/Dark mode toggle
- **Language Toggle**: Multi-language support (EN, ES, FR)

### 🏃 Workout Management
- **CRUD Operations**: Add, edit, delete, and duplicate workouts
- **Workout Categories**: Cardio, strength, yoga, stretching
- **Workout Details**: Name, duration, calories burned, notes
- **Workout History**: Complete workout log with dates

### 📅 Smart Tracking
- **Daily Workouts**: Track today's activities
- **Weekly Summary**: Progress overview for the week
- **Monthly Summary**: Long-term progress tracking
- **Calendar View**: Visual calendar interface

### 🚶 Activity Tracking (Frontend)
- **Steps Tracker**: Manual step input with daily goals
- **Progress Bars**: Visual step progress indicators
- **Weekly History**: Step tracking over time
- **Calories Tracker**: Burned and consumed calories
- **Net Calories**: Automatic calculation
- **Water Intake**: Daily water goal tracking
- **One-tap Add**: Quick water logging (250ml per tap)

### 🧮 Health Calculators
- **BMI Calculator**: Body Mass Index with visual indicators
- **BMR Calculator**: Basal Metabolic Rate
- **Activity Levels**: Sedentary to extremely active
- **Visual Results**: Color-coded BMI categories

### 💧 Water & Habit Tracking
- **Daily Water Goal**: Customizable water intake targets
- **Progress Animation**: Visual water intake progress
- **Sleep Tracker**: Sleep hours input with quality indicators
- **Weekly Sleep Chart**: Sleep pattern visualization

### 📊 Progress & Analytics
- **Interactive Charts**: Calories burned and steps progress
- **Chart.js Integration**: Professional data visualization
- **BMI Trend Charts**: Historical BMI tracking
- **Workout Analytics**: Exercise category breakdown

### 🏆 Achievements (Gamification)
- **Badge System**: Multiple achievement categories
- **Streak Tracking**: Consecutive day workout tracking
- **Point System**: Earn points for activities
- **Level System**: Progress through fitness levels
- **Achievement Unlocks**: First workout, 10K steps, hydration hero

### 🎨 Smart UI Features
- **Animated Counters**: Smooth number animations
- **Progress Rings**: Circular progress indicators
- **Skeleton Loaders**: Loading states
- **Toast Notifications**: User feedback system
- **Responsive Design**: Mobile-first approach
- **Dark Mode**: Complete dark theme support

### 💾 Data Management (Frontend)
- **LocalStorage**: Persistent data storage
- **Auto Save**: Automatic data persistence
- **Auto Load**: Seamless data restoration
- **Clear Data**: Complete data reset option
- **Export Data**: JSON data export functionality

## 🛠️ Technical Implementation

### Architecture
- **Modular JavaScript**: Separate modules for different features
- **ES6 Classes**: Modern JavaScript class structure
- **Event-Driven**: Custom events for component communication
- **Responsive CSS**: Mobile-first responsive design

### Key Components
- **FitTracker**: Main application controller
- **HealthCalculators**: BMI, BMR calculation engine
- **ActivityTracker**: Steps, calories, water tracking
- **ChartsManager**: Data visualization and analytics
- **GamificationManager**: Achievements and progress tracking
- **NotificationManager**: User feedback and notifications
- **StorageManager**: Data persistence layer

### External Dependencies
- **Tailwind CSS**: Utility-first CSS framework
- **Chart.js**: Interactive charts and graphs
- **Font Awesome**: Professional icons
- **Google Fonts**: Typography (Inter font family)

## 🚀 Getting Started

### Prerequisites
- Modern web browser with JavaScript enabled
- Local web server (recommended for full functionality)

### Installation
1. Clone or download the project files
2. Ensure all files are in their respective directories:
   ```
   project/
   ├── index.html
   ├── css/
   │   └── style.css
   └── js/
       ├── app.js
       ├── calculators.js
       ├── tracking.js
       ├── charts.js
       ├── gamification.js
       ├── notifications.js
       └── storage.js
   ```

3. Open `index.html` in your web browser
4. Start tracking your fitness journey!

## 📱 Usage Guide

### Initial Setup
1. Click the profile icon to set up your personal information
2. Configure your fitness goals and daily targets
3. Choose your preferred theme (light/dark)
4. Select your language preference

### Adding Workouts
1. Navigate to the Workouts section
2. Click "Add Workout" button
3. Fill in workout details (name, category, duration, calories)
4. Save the workout to track your progress

### Tracking Activities
1. Use the dashboard quick actions or navigate to Tracking
2. Update your daily steps manually
3. Log calories burned and consumed
4. Track water intake with one-tap buttons

### Health Calculations
1. Go to Calculators section
2. Enter your measurements for BMI calculation
3. Use BMR calculator to determine daily calorie needs
4. View results with visual indicators

### Progress Monitoring
1. Check the Progress section for charts and analytics
2. View weekly trends in calories and steps
3. Monitor achievement progress
4. Track your fitness level improvements

## 🎯 Key Features in Detail

### Dashboard
- **Summary Cards**: Real-time overview of calories, steps, water, and workouts
- **Weekly Progress**: Visual representation of weekly activity
- **Quick Actions**: Fast access to common tasks

### Workout Management
- **Categories**: Organize workouts by type (cardio, strength, yoga, stretching)
- **Duplicate Function**: Quickly copy existing workouts
- **Progressive Tracking**: Monitor workout frequency and intensity

### Health Metrics
- **BMI Calculator**: Instant BMI calculation with category indication
- **BMR Calculator**: Personalized daily calorie needs
- **Activity Multipliers**: Adjust for different activity levels

### Gamification System
- **Achievement Categories**: Workout, streak, steps, water, health, habit, exploration
- **Progressive Difficulty**: Easy, medium, hard achievements
- **Point System**: Earn points for activities and achievements
- **Level Progression**: Advance through fitness levels

## 🔧 Customization

### Adding New Features
The modular architecture makes it easy to add new features:

1. Create new JavaScript modules in the `js/` directory
2. Add corresponding HTML sections
3. Update the navigation and routing
4. Implement data persistence in the storage module

### Styling
- Modify `css/style.css` for custom styling
- Use Tailwind CSS classes for rapid prototyping
- Dark mode is fully supported with CSS custom properties

### Data Storage
- LocalStorage is used for client-side persistence
- Data is automatically saved on changes
- Export functionality available for data backup

## 📊 Data Models

### User Profile
```javascript
{
  age: number,
  gender: string,
  height: number,
  weight: number,
  goal: string,
  bmi: number,
  bmiCategory: string,
  bmr: number,
  dailyCalories: number
}
```

### Workout
```javascript
{
  id: string,
  name: string,
  category: string,
  duration: number,
  calories: number,
  notes: string,
  date: string
}
```

### Activities
```javascript
{
  steps: number,
  caloriesBurned: number,
  caloriesConsumed: number,
  water: number
}
```

### Goals
```javascript
{
  steps: number,
  calories: number,
  water: number
}
```

## 🎮 Achievement System

### Available Achievements
- **First Steps**: Complete your first workout
- **3-Day Streak**: Work out for 3 consecutive days
- **Week Warrior**: 7-day workout streak
- **Monthly Master**: 30-day workout streak
- **5K Steps**: Reach 5,000 steps in a day
- **10K Steps Champion**: Reach 10,000 steps in a day
- **Hydration Hero**: Meet daily water intake goal
- **Calorie Crusher**: Burn daily calorie goal
- **Healthy BMI**: Achieve BMI in healthy range (18.5-24.9)
- **Cardio Master**: Complete 20 cardio workouts
- **Strength Builder**: Complete 15 strength workouts
- **Flexible Yogi**: Complete 10 yoga sessions
- **Early Bird**: Workout before 7 AM
- **Night Owl**: Workout after 9 PM
- **Weekend Warrior**: Workouts on both Saturday and Sunday
- **Variety Seeker**: Complete workouts in all 4 categories

## 📈 Analytics

### Charts and Visualizations
- **Calories Burned**: Weekly calories overview
- **Steps Progress**: Daily step tracking
- **BMI Trend**: Historical BMI changes
- **Workout Categories**: Exercise type distribution

### Progress Tracking
- **Weekly Summaries**: Comprehensive weekly reports
- **Monthly Trends**: Long-term progress visualization
- **Achievement Progress**: Unlock status and completion rates
- **Streak Tracking**: Consecutive day counters

## 🔒 Privacy & Security

- All data is stored locally in the browser
- No external data transmission
- User has full control over their data
- Clear data functionality for privacy
- Export/import for data portability

## 🌐 Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

### Development Setup
1. Fork or clone the repository
2. Set up a local development server
3. Make your changes in the appropriate modules
4. Test thoroughly across different browsers
5. Submit pull request with detailed description

### Code Style
- Use ES6+ JavaScript features
- Follow modular architecture
- Comment complex logic
- Maintain responsive design principles
- Test dark mode compatibility

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

For issues, feature requests, or questions:
1. Check the documentation first
2. Search existing issues
3. Create a new issue with detailed description
4. Include browser information and steps to reproduce

## 🎉 Acknowledgments

- **Chart.js** for beautiful interactive charts
- **Tailwind CSS** for rapid UI development
- **Font Awesome** for professional icons
- **Google Fonts** for typography
- **FitTracker Community** for feedback and feature suggestions

---

**Start your fitness journey today with FitTracker!** 💪✨