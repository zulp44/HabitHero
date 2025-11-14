// HabitHero - Gamified Habit Tracker
// Main JavaScript File

// ==================== DATA STRUCTURE ====================
let appData = {
    user: {
        level: 1,
        xp: 0,
        totalXP: 0,
        badges: [],
        joinDate: new Date().toISOString().split('T')[0],
        streakFreezeUsed: false
    },
    habits: [],
    dailyQuests: {
        date: new Date().toISOString().split('T')[0],
        quests: []
    }
};

// Badge Definitions
const BADGES = {
    firstStep: {
        id: 'firstStep',
        name: 'First Step',
        description: 'Complete your first habit',
        emoji: '🎯',
        condition: (data) => {
            const totalCompletions = data.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
            return totalCompletions >= 1;
        }
    },
    consistentBeginner: {
        id: 'consistentBeginner',
        name: 'Consistent Beginner',
        description: 'Achieve a 7-day streak',
        emoji: '🔥',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 7);
        }
    },
    habitWarrior: {
        id: 'habitWarrior',
        name: 'Habit Warrior',
        description: 'Achieve a 30-day streak',
        emoji: '⚔️',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 30);
        }
    },
    centuryClub: {
        id: 'centuryClub',
        name: 'Century Club',
        description: 'Achieve a 100-day streak',
        emoji: '💯',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 100);
        }
    },
    multiTasker: {
        id: 'multiTasker',
        name: 'Multi-tasker',
        description: 'Complete 5 habits in one day',
        emoji: '🎪',
        condition: (data) => {
            const today = new Date().toISOString().split('T')[0];
            const todayCompletions = data.habits.reduce((count, habit) => {
                const hasCompleted = habit.completions.some(c => c.date === today);
                return count + (hasCompleted ? 1 : 0);
            }, 0);
            return todayCompletions >= 5;
        }
    },
    earlyBird: {
        id: 'earlyBird',
        name: 'Early Bird',
        description: 'Complete a habit before 9 AM (3 times)',
        emoji: '🌅',
        condition: (data) => {
            let earlyCompletions = 0;
            data.habits.forEach(habit => {
                habit.completions.forEach(completion => {
                    if (completion.time && parseInt(completion.time.split(':')[0]) < 9) {
                        earlyCompletions++;
                    }
                });
            });
            return earlyCompletions >= 3;
        }
    },
    nightOwl: {
        id: 'nightOwl',
        name: 'Night Owl',
        description: 'Complete a habit after 9 PM (3 times)',
        emoji: '🦉',
        condition: (data) => {
            let nightCompletions = 0;
            data.habits.forEach(habit => {
                habit.completions.forEach(completion => {
                    if (completion.time && parseInt(completion.time.split(':')[0]) >= 21) {
                        nightCompletions++;
                    }
                });
            });
            return nightCompletions >= 3;
        }
    },
    perfectionist: {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: '100% completion rate in one week',
        emoji: '✨',
        condition: (data) => {
            // Check last 7 days
            const today = new Date();
            const weekAgo = new Date(today);
            weekAgo.setDate(today.getDate() - 7);
            
            let totalExpected = 0;
            let totalCompleted = 0;
            
            data.habits.forEach(habit => {
                const frequency = habit.frequency;
                for (let d = new Date(weekAgo); d <= today; d.setDate(d.getDate() + 1)) {
                    const dateStr = d.toISOString().split('T')[0];
                    const dayOfWeek = d.getDay();
                    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                    
                    let shouldCount = false;
                    if (frequency === 'daily') shouldCount = true;
                    else if (frequency === 'weekdays') shouldCount = dayOfWeek >= 1 && dayOfWeek <= 5;
                    else if (frequency === 'weekends') shouldCount = dayOfWeek === 0 || dayOfWeek === 6;
                    else if (Array.isArray(frequency)) {
                        shouldCount = frequency.includes(dayNames[dayOfWeek]);
                    }
                    
                    if (shouldCount) {
                        totalExpected += habit.target;
                        const completions = habit.completions.filter(c => c.date === dateStr).length;
                        totalCompleted += Math.min(completions, habit.target);
                    }
                }
            });
            
            return totalExpected > 0 && (totalCompleted / totalExpected) === 1;
        }
    },
    // Milestone Streak Badges
    streakThree: {
        id: 'streakThree',
        name: 'Getting Started',
        description: 'Achieve a 3-day streak',
        emoji: '🌟',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 3);
        }
    },
    streakFive: {
        id: 'streakFive',
        name: 'Building Momentum',
        description: 'Achieve a 5-day streak',
        emoji: '⭐',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 5);
        }
    },
    streakFourteen: {
        id: 'streakFourteen',
        name: 'Two Weeks Strong',
        description: 'Achieve a 14-day streak',
        emoji: '💫',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 14);
        }
    },
    streakFifty: {
        id: 'streakFifty',
        name: 'Fifty Days Champion',
        description: 'Achieve a 50-day streak',
        emoji: '🏅',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 50);
        }
    },
    // Completion Milestones
    tenCompletions: {
        id: 'tenCompletions',
        name: 'Decade Achievement',
        description: 'Complete 10 habits total',
        emoji: '🎊',
        condition: (data) => {
            const totalCompletions = data.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
            return totalCompletions >= 10;
        }
    },
    twentyFiveCompletions: {
        id: 'twentyFiveCompletions',
        name: 'Quarter Century',
        description: 'Complete 25 habits total',
        emoji: '🎉',
        condition: (data) => {
            const totalCompletions = data.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
            return totalCompletions >= 25;
        }
    },
    fiftyCompletions: {
        id: 'fiftyCompletions',
        name: 'Half Century',
        description: 'Complete 50 habits total',
        emoji: '🎈',
        condition: (data) => {
            const totalCompletions = data.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
            return totalCompletions >= 50;
        }
    },
    hundredCompletions: {
        id: 'hundredCompletions',
        name: 'Century Master',
        description: 'Complete 100 habits total',
        emoji: '💯',
        condition: (data) => {
            const totalCompletions = data.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
            return totalCompletions >= 100;
        }
    },
    fiveHundredCompletions: {
        id: 'fiveHundredCompletions',
        name: 'Habit Legend',
        description: 'Complete 500 habits total',
        emoji: '👑',
        condition: (data) => {
            const totalCompletions = data.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
            return totalCompletions >= 500;
        }
    },
    // Level Badges
    levelFive: {
        id: 'levelFive',
        name: 'Rising Star',
        description: 'Reach Level 5',
        emoji: '⭐',
        condition: (data) => {
            return data.user.level >= 5;
        }
    },
    levelTen: {
        id: 'levelTen',
        name: 'Experienced Hero',
        description: 'Reach Level 10',
        emoji: '🌟',
        condition: (data) => {
            return data.user.level >= 10;
        }
    },
    levelFifteen: {
        id: 'levelFifteen',
        name: 'Veteran Warrior',
        description: 'Reach Level 15',
        emoji: '🎖️',
        condition: (data) => {
            return data.user.level >= 15;
        }
    },
    levelTwenty: {
        id: 'levelTwenty',
        name: 'Elite Champion',
        description: 'Reach Level 20',
        emoji: '🏆',
        condition: (data) => {
            return data.user.level >= 20;
        }
    },
    levelTwentyFive: {
        id: 'levelTwentyFive',
        name: 'Master of Habits',
        description: 'Reach Level 25',
        emoji: '👑',
        condition: (data) => {
            return data.user.level >= 25;
        }
    },
    levelFifty: {
        id: 'levelFifty',
        name: 'Legendary Hero',
        description: 'Reach Level 50',
        emoji: '⚡',
        condition: (data) => {
            return data.user.level >= 50;
        }
    },
    // XP Milestones
    xpFiveHundred: {
        id: 'xpFiveHundred',
        name: 'XP Collector',
        description: 'Earn 500 total XP',
        emoji: '💰',
        condition: (data) => {
            return data.user.totalXP >= 500;
        }
    },
    xpThousand: {
        id: 'xpThousand',
        name: 'XP Millionaire',
        description: 'Earn 1,000 total XP',
        emoji: '💎',
        condition: (data) => {
            return data.user.totalXP >= 1000;
        }
    },
    xpFiveThousand: {
        id: 'xpFiveThousand',
        name: 'XP Master',
        description: 'Earn 5,000 total XP',
        emoji: '💍',
        condition: (data) => {
            return data.user.totalXP >= 5000;
        }
    },
    // Habit Creation Badges
    threeHabits: {
        id: 'threeHabits',
        name: 'Habit Builder',
        description: 'Create 3 different habits',
        emoji: '🏗️',
        condition: (data) => {
            return data.habits.length >= 3;
        }
    },
    fiveHabits: {
        id: 'fiveHabits',
        name: 'Habit Collector',
        description: 'Create 5 different habits',
        emoji: '📦',
        condition: (data) => {
            return data.habits.length >= 5;
        }
    },
    tenHabits: {
        id: 'tenHabits',
        name: 'Habit Mastermind',
        description: 'Create 10 different habits',
        emoji: '🧠',
        condition: (data) => {
            return data.habits.length >= 10;
        }
    },
    // Daily Achievement Badges
    perfectDayOne: {
        id: 'perfectDayOne',
        name: 'Perfect Day',
        description: 'Complete all habits in one day',
        emoji: '☀️',
        condition: (data) => {
            const today = new Date().toISOString().split('T')[0];
            const dayOfWeek = new Date().getDay();
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            
            const activeHabits = data.habits.filter(habit => {
                const frequency = habit.frequency;
                if (frequency === 'daily') return true;
                if (frequency === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
                if (frequency === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
                if (Array.isArray(frequency)) {
                    return frequency.includes(dayNames[dayOfWeek]);
                }
                return false;
            });
            
            if (activeHabits.length === 0) return false;
            
            return activeHabits.every(habit => {
                const todayCompletions = habit.completions.filter(c => c.date === today).length;
                return todayCompletions >= habit.target;
            });
        }
    },
    perfectWeek: {
        id: 'perfectWeek',
        name: 'Perfect Week',
        description: 'Complete all habits every day for 7 days',
        emoji: '📅',
        condition: (data) => {
            const today = new Date();
            const weekAgo = new Date(today);
            weekAgo.setDate(today.getDate() - 7);
            
            for (let d = new Date(weekAgo); d <= today; d.setDate(d.getDate() + 1)) {
                const dateStr = d.toISOString().split('T')[0];
                const dayOfWeek = d.getDay();
                const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                
                const activeHabits = data.habits.filter(habit => {
                    const frequency = habit.frequency;
                    if (frequency === 'daily') return true;
                    if (frequency === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
                    if (frequency === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
                    if (Array.isArray(frequency)) {
                        return frequency.includes(dayNames[dayOfWeek]);
                    }
                    return false;
                });
                
                if (activeHabits.length === 0) continue;
                
                const allCompleted = activeHabits.every(habit => {
                    const dateCompletions = habit.completions.filter(c => c.date === dateStr).length;
                    return dateCompletions >= habit.target;
                });
                
                if (!allCompleted) return false;
            }
            
            return true;
        }
    },
    // Time-Based Badges
    quickStarter: {
        id: 'quickStarter',
        name: 'Quick Starter',
        description: 'Complete a habit within first hour of day (3 times)',
        emoji: '⏰',
        condition: (data) => {
            let quickCompletions = 0;
            data.habits.forEach(habit => {
                habit.completions.forEach(completion => {
                    if (completion.time) {
                        const hour = parseInt(completion.time.split(':')[0]);
                        if (hour >= 5 && hour <= 7) { // Early morning
                            quickCompletions++;
                        }
                    }
                });
            });
            return quickCompletions >= 3;
        }
    },
    weekendWarrior: {
        id: 'weekendWarrior',
        name: 'Weekend Warrior',
        description: 'Complete habits on weekends (10 times)',
        emoji: '🏖️',
        condition: (data) => {
            let weekendCompletions = 0;
            data.habits.forEach(habit => {
                habit.completions.forEach(completion => {
                    const date = new Date(completion.date + 'T00:00:00');
                    const dayOfWeek = date.getDay();
                    if (dayOfWeek === 0 || dayOfWeek === 6) { // Sunday or Saturday
                        weekendCompletions++;
                    }
                });
            });
            return weekendCompletions >= 10;
        }
    },
    // Special Achievement Badges
    twoHabitStreak: {
        id: 'twoHabitStreak',
        name: 'Double Trouble',
        description: 'Maintain 2+ habits with 5+ day streaks simultaneously',
        emoji: '🎯',
        condition: (data) => {
            const activeStreaks = data.habits.filter(habit => habit.currentStreak >= 5).length;
            return activeStreaks >= 2;
        }
    },
    threeHabitStreak: {
        id: 'threeHabitStreak',
        name: 'Triple Threat',
        description: 'Maintain 3+ habits with 7+ day streaks simultaneously',
        emoji: '🎪',
        condition: (data) => {
            const activeStreaks = data.habits.filter(habit => habit.currentStreak >= 7).length;
            return activeStreaks >= 3;
        }
    },
    comebackKid: {
        id: 'comebackKid',
        name: 'Comeback Kid',
        description: 'Restart a habit after losing streak and reach 7 days',
        emoji: '🔄',
        condition: (data) => {
            return data.habits.some(habit => {
                return habit.currentStreak >= 7 && habit.bestStreak > habit.currentStreak;
            });
        }
    },
    // Consistency Badges
    threeDayStreak: {
        id: 'threeDayStreak',
        name: 'Three Days Strong',
        description: 'Complete any habit for 3 consecutive days',
        emoji: '💪',
        condition: (data) => {
            return data.habits.some(habit => habit.currentStreak >= 3);
        }
    },
    streakMaster: {
        id: 'streakMaster',
        name: 'Streak Master',
        description: 'Have 5+ habits with active streaks',
        emoji: '🔥',
        condition: (data) => {
            const activeStreaks = data.habits.filter(habit => habit.currentStreak > 0).length;
            return activeStreaks >= 5;
        }
    },
    // Speed Badges
    speedDemon: {
        id: 'speedDemon',
        name: 'Speed Demon',
        description: 'Complete 3 habits within 30 minutes',
        emoji: '⚡',
        condition: (data) => {
            const today = new Date().toISOString().split('T')[0];
            const todayCompletions = [];
            
            data.habits.forEach(habit => {
                habit.completions.filter(c => c.date === today).forEach(completion => {
                    if (completion.time) {
                        const time = completion.time.split(':').map(Number);
                        const minutes = time[0] * 60 + time[1];
                        todayCompletions.push({ habitId: habit.id, minutes });
                    }
                });
            });
            
            if (todayCompletions.length < 3) return false;
            
            todayCompletions.sort((a, b) => a.minutes - b.minutes);
            
            // Check if 3 habits completed within 30 minutes
            for (let i = 0; i <= todayCompletions.length - 3; i++) {
                const timeDiff = todayCompletions[i + 2].minutes - todayCompletions[i].minutes;
                if (timeDiff <= 30) {
                    return true;
                }
            }
            
            return false;
        }
    }
};

// Daily Quest Definitions
const DAILY_QUESTS = [
    {
        id: 'complete3',
        title: 'Complete 3 habits today',
        xp: 20,
        check: (data) => {
            const today = new Date().toISOString().split('T')[0];
            const todayCount = data.habits.reduce((count, habit) => {
                return count + (habit.completions.some(c => c.date === today) ? 1 : 0);
            }, 0);
            return todayCount >= 3;
        }
    },
    {
        id: 'earlyCheckIn',
        title: 'Check in before 10 AM',
        xp: 10,
        check: (data) => {
            const today = new Date().toISOString().split('T')[0];
            const now = new Date();
            if (now.getHours() >= 10) return false;
            
            return data.habits.some(habit => {
                return habit.completions.some(c => {
                    if (c.date === today && c.time) {
                        const hour = parseInt(c.time.split(':')[0]);
                        return hour < 10;
                    }
                    return false;
                });
            });
        }
    },
    {
        id: 'perfectDay',
        title: 'Perfect day: all habits done',
        xp: 50,
        check: (data) => {
            const today = new Date().toISOString().split('T')[0];
            const dayOfWeek = new Date().getDay();
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            
            const activeHabits = data.habits.filter(habit => {
                const frequency = habit.frequency;
                if (frequency === 'daily') return true;
                if (frequency === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
                if (frequency === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
                if (Array.isArray(frequency)) {
                    return frequency.includes(dayNames[dayOfWeek]);
                }
                return false;
            });
            
            if (activeHabits.length === 0) return false;
            
            return activeHabits.every(habit => {
                const todayCompletions = habit.completions.filter(c => c.date === today).length;
                return todayCompletions >= habit.target;
            });
        }
    }
];

// ==================== UTILITY FUNCTIONS ====================
function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

function getCurrentTime() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
}

function getDayName(dayIndex) {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[dayIndex];
}

// ==================== LOCALSTORAGE ====================
function saveToLocalStorage() {
    try {
        localStorage.setItem('habitHero', JSON.stringify(appData));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem('habitHero');
        if (saved) {
            appData = JSON.parse(saved);
            // Reset daily quests if it's a new day
            resetDailyQuestsIfNeeded();
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

function resetDailyQuestsIfNeeded() {
    const today = getCurrentDate();
    if (appData.dailyQuests.date !== today) {
        appData.dailyQuests.date = today;
        appData.dailyQuests.quests = DAILY_QUESTS.map(quest => ({
            id: quest.id,
            title: quest.title,
            xp: quest.xp,
            completed: false
        }));
        saveToLocalStorage();
    }
}

// ==================== HABIT MANAGEMENT ====================
function generateHabitId() {
    return 'habit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function addHabit(name, icon, frequency, target) {
    const habit = {
        id: generateHabitId(),
        name: name.trim(),
        icon: icon,
        frequency: frequency,
        target: parseInt(target),
        createdDate: getCurrentDate(),
        completions: [],
        currentStreak: 0,
        bestStreak: 0
    };
    
    appData.habits.push(habit);
    saveToLocalStorage();
    renderHabitsList();
    
    // Check for badges
    checkBadges();
}

function editHabit(habitId, name, icon, frequency, target) {
    const habit = appData.habits.find(h => h.id === habitId);
    if (habit) {
        habit.name = name.trim();
        habit.icon = icon;
        habit.frequency = frequency;
        habit.target = parseInt(target);
        saveToLocalStorage();
        renderHabitsList();
        renderDashboard();
    }
}

function deleteHabit(habitId) {
    if (confirm('Are you sure you want to delete this habit?')) {
        appData.habits = appData.habits.filter(h => h.id !== habitId);
        saveToLocalStorage();
        renderHabitsList();
        renderDashboard();
        renderProgress();
    }
}

function completeHabit(habitId) {
    const habit = appData.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    const today = getCurrentDate();
    const now = getCurrentTime();
    
    // Check if already completed today
    const todayCompletions = habit.completions.filter(c => c.date === today);
    if (todayCompletions.length >= habit.target) {
        showToast('warning', 'Already Completed!', 'You have already completed this habit for today!', 3000);
        return;
    }
    
    const oldStreak = habit.currentStreak;
    
    // Add completion
    const xpEarned = 10;
    habit.completions.push({
        date: today,
        time: now,
        xpEarned: xpEarned
    });
    
    // Update streak
    updateStreak(habitId);
    
    // Calculate XP (with streak bonus)
    let totalXP = xpEarned;
    const streakBonus = calculateStreakBonus(habit.currentStreak);
    if (streakBonus > 0) {
        totalXP += streakBonus;
    }
    
    // Add XP
    addXP(totalXP);
    
    // Show XP gain animation
    showXPGainAnimation(totalXP);
    
    // Play check animation
    playCheckAnimation(habitId);
    
    // Update UI
    saveToLocalStorage();
    renderHabitsList();
    renderDashboard();
    renderProgress();
    
    // Check badges and quests
    checkBadges();
    checkDailyQuests();
    
    // Celebration popup
    setTimeout(() => {
        showCelebrationPopup(habit, totalXP, habit.currentStreak);
    }, 500);
    
    // Character reaction
    if (habit.currentStreak >= 7) {
        triggerCharacterReaction('excited');
    } else {
        triggerCharacterReaction('happy');
    }
    
    // Toast notification
    const streakText = habit.currentStreak > 1 ? `🔥 Streak: ${habit.currentStreak} days` : 'New streak started!';
    showToast('success', 'Habit Completed!', `+${totalXP} XP earned! ${streakText}`, 3000);
    
    // Check for motivational quote (occasional - 10% chance)
    if (Math.random() < 0.1) {
        setTimeout(() => {
            showMotivationalQuote();
        }, 2000);
    }
}

function updateStreak(habitId) {
    const habit = appData.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    // Sort completions by date
    habit.completions.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Calculate current streak
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check frequency
    const frequency = habit.frequency;
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        const dayOfWeek = checkDate.getDay();
        
        // Check if this day should have the habit
        let shouldHave = false;
        if (frequency === 'daily') shouldHave = true;
        else if (frequency === 'weekdays') shouldHave = dayOfWeek >= 1 && dayOfWeek <= 5;
        else if (frequency === 'weekends') shouldHave = dayOfWeek === 0 || dayOfWeek === 6;
        else if (Array.isArray(frequency)) {
            shouldHave = frequency.includes(dayNames[dayOfWeek]);
        }
        
        if (!shouldHave) continue;
        
        // Check if completed
        const dateCompletions = habit.completions.filter(c => c.date === dateStr);
        const completed = dateCompletions.length >= habit.target;
        
        if (completed && (i === 0 || streak > 0)) {
            streak++;
        } else if (streak === 0 && i === 0) {
            // Today completed but no streak yet
            streak = 1;
            break;
        } else {
            break;
        }
    }
    
    habit.currentStreak = streak;
    if (streak > habit.bestStreak) {
        habit.bestStreak = streak;
    }
}

function calculateStreakBonus(streak) {
    if (streak >= 100) return 1000;
    if (streak >= 30) return 200;
    if (streak >= 7) return 50;
    return 0;
}

// ==================== XP & LEVEL SYSTEM ====================
function addXP(amount) {
    appData.user.xp += amount;
    appData.user.totalXP += amount;
    
    const oldLevel = appData.user.level;
    const newLevel = calculateLevel(appData.user.totalXP);
    
    if (newLevel > oldLevel) {
        appData.user.level = newLevel;
        showLevelUpModal(newLevel);
        updateCharacter();
        // Check for level badges
        checkBadges();
    }
    
    saveToLocalStorage();
    updateXPDisplay();
    
    // Check for XP milestone badges
    checkBadges();
}

function calculateLevel(totalXP) {
    return Math.floor(totalXP / 100) + 1;
}

function getXPForNextLevel(level) {
    return level * 100;
}

function getXPInCurrentLevel(totalXP) {
    const level = calculateLevel(totalXP);
    const xpForCurrentLevel = (level - 1) * 100;
    return totalXP - xpForCurrentLevel;
}

function updateXPDisplay() {
    const level = appData.user.level;
    const totalXP = appData.user.totalXP;
    const xpInLevel = getXPInCurrentLevel(totalXP);
    const xpForNextLevel = getXPForNextLevel(level);
    const xpProgress = (xpInLevel / 100) * 100;
    
    document.getElementById('userLevel').textContent = level;
    document.getElementById('currentXP').textContent = xpInLevel;
    document.getElementById('nextLevelXP').textContent = xpForNextLevel;
    document.getElementById('xpBar').style.width = xpProgress + '%';
    
    // Update dashboard
    const dashboardLevel = document.getElementById('dashboardLevel');
    if (dashboardLevel) dashboardLevel.textContent = level;
    const totalXPEl = document.getElementById('totalXP');
    if (totalXPEl) totalXPEl.textContent = totalXP;
}

// ==================== CHARACTER SYSTEM ====================
function updateCharacter() {
    const level = appData.user.level;
    let character = '🧙'; // Default
    
    if (level >= 21) character = '👑'; // Master
    else if (level >= 11) character = '🦸'; // Advanced
    else if (level >= 6) character = '🎩'; // Intermediate
    else character = '🧙'; // Beginner
    
    document.getElementById('characterAvatar').textContent = character;
    const characterDisplay = document.getElementById('characterDisplay');
    if (characterDisplay) {
        characterDisplay.textContent = character;
        characterDisplay.classList.add('character-evolve');
        setTimeout(() => {
            characterDisplay.classList.remove('character-evolve');
        }, 1000);
    }
}

// ==================== BADGE SYSTEM ====================
function checkBadges() {
    Object.values(BADGES).forEach(badge => {
        if (appData.user.badges.includes(badge.id)) return; // Already unlocked
        
        if (badge.condition(appData)) {
            unlockBadge(badge.id);
        }
    });
}

function unlockBadge(badgeId) {
    const badge = BADGES[badgeId];
    if (!badge || appData.user.badges.includes(badgeId)) return;
    
    appData.user.badges.push(badgeId);
    saveToLocalStorage();
    
    // Show unlock modal
    showBadgeUnlockModal(badge);
    
    // Render badges page
    renderBadges();
    renderDashboard();
}

function showBadgeUnlockModal(badge) {
    document.getElementById('badgeUnlockName').textContent = badge.name + ' - ' + badge.description;
    const modal = document.getElementById('badgeUnlockModal');
    modal.classList.remove('hidden');
    modal.classList.add('active');
    
    // Confetti
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
    });
}

function closeBadgeUnlockModal() {
    const modal = document.getElementById('badgeUnlockModal');
    modal.classList.add('hidden');
    modal.classList.remove('active');
}

// ==================== DAILY QUESTS ====================
function resetDailyQuests() {
    const today = getCurrentDate();
    appData.dailyQuests.date = today;
    appData.dailyQuests.quests = DAILY_QUESTS.map(quest => ({
        id: quest.id,
        title: quest.title,
        xp: quest.xp,
        completed: false
    }));
    saveToLocalStorage();
    renderDashboard();
}

function checkDailyQuests() {
    DAILY_QUESTS.forEach(quest => {
        const questData = appData.dailyQuests.quests.find(q => q.id === quest.id);
        if (!questData || questData.completed) return;
        
        if (quest.check(appData)) {
            questData.completed = true;
            addXP(quest.xp);
            saveToLocalStorage();
            renderDashboard();
        }
    });
}

// ==================== RENDERING FUNCTIONS ====================
function renderHabitsList() {
    const container = document.getElementById('habitsList');
    const emptyState = document.getElementById('emptyHabits');
    
    if (appData.habits.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    const today = getCurrentDate();
    const dayOfWeek = new Date().getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    let habitsToShow = appData.habits;
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    
    if (activeFilter === 'today') {
        habitsToShow = appData.habits.filter(habit => {
            const frequency = habit.frequency;
            if (frequency === 'daily') return true;
            if (frequency === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
            if (frequency === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
            if (Array.isArray(frequency)) {
                return frequency.includes(dayNames[dayOfWeek]);
            }
            return false;
        });
    } else if (activeFilter === 'active') {
        habitsToShow = appData.habits.filter(habit => habit.currentStreak > 0);
    }
    
    container.innerHTML = habitsToShow.map(habit => {
        const todayCompletions = habit.completions.filter(c => c.date === today).length;
        const progress = Math.min((todayCompletions / habit.target) * 100, 100);
        const isCompleted = todayCompletions >= habit.target;
        
        // Check if habit should be active today
        const frequency = habit.frequency;
        let isActiveToday = false;
        if (frequency === 'daily') isActiveToday = true;
        else if (frequency === 'weekdays') isActiveToday = dayOfWeek >= 1 && dayOfWeek <= 5;
        else if (frequency === 'weekends') isActiveToday = dayOfWeek === 0 || dayOfWeek === 6;
        else if (Array.isArray(frequency)) {
            isActiveToday = frequency.includes(dayNames[dayOfWeek]);
        }
        
        return `
            <div class="habit-card bg-gray-800 rounded-lg p-4 md:p-6 border border-gray-700" data-habit-id="${habit.id}">
                <div class="flex items-start justify-between mb-3 md:mb-4">
                    <div class="flex items-center space-x-2 md:space-x-3 flex-1 min-w-0">
                        <span class="text-2xl md:text-3xl flex-shrink-0">${habit.icon}</span>
                        <div class="min-w-0 flex-1">
                            <h3 class="text-lg md:text-xl font-bold truncate">${habit.name}</h3>
                            <p class="text-xs md:text-sm text-gray-400">Target: ${habit.target}x per ${frequency === 'daily' ? 'day' : Array.isArray(frequency) ? 'week' : frequency}</p>
                        </div>
                    </div>
                    <div class="flex gap-2 flex-shrink-0 ml-2">
                        <button onclick="openEditHabitModal('${habit.id}')" class="text-lg md:text-base text-gray-400 hover:text-white">✏️</button>
                        <button onclick="deleteHabit('${habit.id}')" class="text-lg md:text-base text-gray-400 hover:text-red-400">🗑️</button>
                    </div>
                </div>
                
                <div class="mb-3 md:mb-4">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs md:text-sm font-medium">Progress Today</span>
                        <span class="text-xs md:text-sm text-gray-400">${todayCompletions}/${habit.target}</span>
                    </div>
                    <div class="w-full bg-gray-700 rounded-full h-2.5 md:h-3">
                        <div class="bg-gradient-to-r from-green-500 to-emerald-500 h-2.5 md:h-3 rounded-full transition-all duration-500" style="width: ${progress}%"></div>
                    </div>
                </div>
                
                <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-0">
                    <div class="flex items-center space-x-2">
                        <span class="streak-fire text-base md:text-lg">🔥</span>
                        <span class="font-bold text-sm md:text-base">${habit.currentStreak} days</span>
                    </div>
                    ${isActiveToday && !isCompleted ? `
                        <button onclick="completeHabit('${habit.id}')" class="bg-gradient-to-r from-green-600 to-emerald-600 px-4 md:px-6 py-2 rounded-lg font-bold text-sm md:text-base hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center space-x-2 w-full md:w-auto">
                            <span>✅</span>
                            <span>Mark as Done</span>
                        </button>
                    ` : isCompleted ? `
                        <button disabled class="bg-gray-700 px-4 md:px-6 py-2 rounded-lg font-bold text-xs md:text-sm text-gray-400 cursor-not-allowed flex items-center justify-center space-x-2 w-full md:w-auto">
                            <span>✓</span>
                            <span>Completed Today</span>
                        </button>
                    ` : `
                        <button disabled class="bg-gray-700 px-4 md:px-6 py-2 rounded-lg font-bold text-xs md:text-sm text-gray-400 cursor-not-allowed w-full md:w-auto">
                            Not Active Today
                        </button>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

function renderDashboard() {
    // Update stats
    const today = getCurrentDate();
    const todayTotal = appData.habits.reduce((count, habit) => {
        const frequency = habit.frequency;
        const dayOfWeek = new Date().getDay();
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        
        let isActive = false;
        if (frequency === 'daily') isActive = true;
        else if (frequency === 'weekdays') isActive = dayOfWeek >= 1 && dayOfWeek <= 5;
        else if (frequency === 'weekends') isActive = dayOfWeek === 0 || dayOfWeek === 6;
        else if (Array.isArray(frequency)) {
            isActive = frequency.includes(dayNames[dayOfWeek]);
        }
        
        return count + (isActive ? 1 : 0);
    }, 0);
    
    const todayCompletion = appData.habits.reduce((count, habit) => {
        const hasCompleted = habit.completions.some(c => c.date === today);
        return count + (hasCompleted ? 1 : 0);
    }, 0);
    
    document.getElementById('todayTotal').textContent = todayTotal;
    document.getElementById('todayCompletion').textContent = todayCompletion;
    
    // Current streak (longest active streak)
    const currentStreak = Math.max(...appData.habits.map(h => h.currentStreak), 0);
    document.getElementById('currentStreak').textContent = currentStreak;
    
    // Total XP
    document.getElementById('totalXP').textContent = appData.user.totalXP;
    
    // Daily Quests
    resetDailyQuestsIfNeeded();
    const questsContainer = document.getElementById('dailyQuests');
    questsContainer.innerHTML = appData.dailyQuests.quests.map(quest => `
        <div class="quest-item flex items-center justify-between p-2 md:p-3 bg-gray-700 rounded-lg ${quest.completed ? 'completed' : ''}">
            <div class="flex items-center space-x-2 md:space-x-3 flex-1 min-w-0">
                <div class="quest-checkbox w-5 h-5 md:w-6 md:h-6 rounded border-2 border-gray-500 flex items-center justify-center flex-shrink-0 ${quest.completed ? 'bg-green-500' : ''}">
                    ${quest.completed ? '✓' : ''}
                </div>
                <span class="text-sm md:text-base truncate">${quest.title}</span>
            </div>
            <span class="text-yellow-400 font-bold text-xs md:text-sm flex-shrink-0 ml-2">+${quest.xp} XP</span>
        </div>
    `).join('');
    
    // Recent Badges
    const badgesContainer = document.getElementById('recentBadges');
    const noBadgesEl = document.getElementById('noBadgesYet');
    const recentBadges = appData.user.badges.slice(-3).reverse().map(id => BADGES[id]).filter(Boolean);
    
    if (recentBadges.length === 0) {
        badgesContainer.innerHTML = '';
        noBadgesEl.classList.remove('hidden');
    } else {
        noBadgesEl.classList.add('hidden');
        badgesContainer.innerHTML = recentBadges.map(badge => `
            <div class="text-center flex-1 min-w-0">
                <div class="text-3xl md:text-4xl mb-1 md:mb-2">${badge.emoji}</div>
                <div class="text-xs md:text-sm font-bold truncate">${badge.name}</div>
            </div>
        `).join('');
    }
    
    updateXPDisplay();
    updateCharacter();
}

function renderProgress() {
    // Statistics
    const totalCompleted = appData.habits.reduce((sum, habit) => sum + habit.completions.length, 0);
    document.getElementById('totalCompleted').textContent = totalCompleted;
    
    const longestStreak = Math.max(...appData.habits.map(h => h.currentStreak), 0);
    document.getElementById('longestStreak').textContent = longestStreak;
    
    const bestStreak = Math.max(...appData.habits.map(h => h.bestStreak), 0);
    document.getElementById('bestStreak').textContent = bestStreak;
    
    // Completion rate (last 7 days)
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    
    let totalExpected = 0;
    let totalCompletedCount = 0;
    
    appData.habits.forEach(habit => {
        const frequency = habit.frequency;
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        
        for (let d = new Date(weekAgo); d <= today; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            const dayOfWeek = d.getDay();
            
            let shouldCount = false;
            if (frequency === 'daily') shouldCount = true;
            else if (frequency === 'weekdays') shouldCount = dayOfWeek >= 1 && dayOfWeek <= 5;
            else if (frequency === 'weekends') shouldCount = dayOfWeek === 0 || dayOfWeek === 6;
            else if (Array.isArray(frequency)) {
                shouldCount = frequency.includes(dayNames[dayOfWeek]);
            }
            
            if (shouldCount) {
                totalExpected += habit.target;
                const completions = habit.completions.filter(c => c.date === dateStr).length;
                totalCompletedCount += Math.min(completions, habit.target);
            }
        }
    });
    
    const completionRate = totalExpected > 0 ? Math.round((totalCompletedCount / totalExpected) * 100) : 0;
    document.getElementById('completionRate').textContent = completionRate;
    
    // Heatmap
    renderHeatmap();
    
    // Charts
    renderCharts();
}

function renderHeatmap() {
    const container = document.getElementById('heatmap');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Show last 52 weeks (364 days)
    const daysToShow = 52 * 7;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - daysToShow + 1);
    
    // Generate data for each day
    let grid = [];
    const currentDate = new Date(startDate);
    
    for (let i = 0; i < daysToShow; i++) {
        const dateStr = currentDate.toISOString().split('T')[0];
        let completions = 0;
        
        appData.habits.forEach(habit => {
            const habitCompletions = habit.completions.filter(c => c.date === dateStr).length;
            completions += habitCompletions;
        });
        
        grid.push({ date: dateStr, completions: completions });
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Simple grid layout - all days in a row
    container.innerHTML = `
        <div class="text-sm text-gray-400 mb-4 text-center">
            Activity over the last 52 weeks
        </div>
        <div class="flex flex-wrap gap-1 justify-center max-h-64 overflow-y-auto p-4">
            ${grid.map((item, index) => {
                const intensity = Math.min(item.completions / 5, 1); // Max 5 completions = full intensity
                const opacity = 0.2 + (intensity * 0.8);
                const bgColor = `rgba(16, 185, 129, ${opacity})`;
                
                return `<div class="heatmap-cell" style="background-color: ${bgColor}" title="${formatDate(item.date)}: ${item.completions} completion${item.completions !== 1 ? 's' : ''}"></div>`;
            }).join('')}
        </div>
        <div class="flex items-center justify-center gap-4 mt-4 text-xs text-gray-400">
            <div class="flex items-center gap-2">
                <span>Less</span>
                <div class="heatmap-cell" style="background-color: rgba(16, 185, 129, 0.2);"></div>
                <div class="heatmap-cell" style="background-color: rgba(16, 185, 129, 0.5);"></div>
                <div class="heatmap-cell" style="background-color: rgba(16, 185, 129, 0.8);"></div>
                <div class="heatmap-cell" style="background-color: rgba(16, 185, 129, 1);"></div>
                <span>More</span>
            </div>
        </div>
    `;
}

function renderCharts() {
    // Wait a bit for canvas elements to be rendered
    setTimeout(() => {
        // Weekly Completion Chart
        const weeklyCtx = document.getElementById('weeklyChart');
        if (weeklyCtx && typeof Chart !== 'undefined') {
            const today = new Date();
            const weeks = [];
            const completions = [];
            
            for (let i = 3; i >= 0; i--) {
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - (i * 7) - (today.getDay() || 7) + 1);
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 6);
                
                let weekCompletions = 0;
                appData.habits.forEach(habit => {
                    habit.completions.forEach(completion => {
                        const compDate = new Date(completion.date + 'T00:00:00');
                        if (compDate >= weekStart && compDate <= weekEnd) {
                            weekCompletions++;
                        }
                    });
                });
                
                weeks.push(`Week ${4-i}`);
                completions.push(weekCompletions);
            }
            
            if (window.weeklyChartInstance) {
                window.weeklyChartInstance.destroy();
            }
            
            window.weeklyChartInstance = new Chart(weeklyCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: weeks,
                    datasets: [{
                        label: 'Completions',
                        data: completions,
                        backgroundColor: 'rgba(99, 102, 241, 0.8)',
                        borderColor: 'rgb(99, 102, 241)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                color: 'rgb(156, 163, 175)'
                            },
                            grid: {
                                color: 'rgba(156, 163, 175, 0.1)'
                            }
                        },
                        x: {
                            ticks: {
                                color: 'rgb(156, 163, 175)'
                            },
                            grid: {
                                color: 'rgba(156, 163, 175, 0.1)'
                            }
                        }
                    }
                }
            });
        }
        
        // Distribution Chart
        const distCtx = document.getElementById('distributionChart');
        if (distCtx && typeof Chart !== 'undefined' && appData.habits.length > 0) {
            const habitCompletions = appData.habits.map(habit => ({
                name: habit.name,
                count: habit.completions.length
            }));
            
            if (window.distributionChartInstance) {
                window.distributionChartInstance.destroy();
            }
            
            window.distributionChartInstance = new Chart(distCtx.getContext('2d'), {
                type: 'pie',
                data: {
                    labels: habitCompletions.map(h => h.name),
                    datasets: [{
                        data: habitCompletions.map(h => h.count),
                        backgroundColor: [
                            'rgba(99, 102, 241, 0.8)',
                            'rgba(139, 92, 246, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(251, 191, 36, 0.8)',
                            'rgba(239, 68, 68, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(236, 72, 153, 0.8)',
                            'rgba(14, 165, 233, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: 'rgb(156, 163, 175)',
                                padding: 15
                            }
                        }
                    }
                }
            });
        } else if (distCtx && appData.habits.length === 0) {
            // Show empty state
            if (window.distributionChartInstance) {
                window.distributionChartInstance.destroy();
            }
        }
    }, 100);
}

function renderBadges() {
    const container = document.getElementById('badgesGrid');
    container.innerHTML = Object.values(BADGES).map(badge => {
        const isUnlocked = appData.user.badges.includes(badge.id);
        return `
            <div class="bg-gray-800 rounded-lg p-3 md:p-6 border border-gray-700 text-center ${isUnlocked ? '' : 'badge-locked'}">
                <div class="text-4xl md:text-6xl mb-2 md:mb-4">${badge.emoji}</div>
                <h3 class="text-sm md:text-lg font-bold mb-1 md:mb-2">${badge.name}</h3>
                <p class="text-xs md:text-sm text-gray-400 line-clamp-2">${badge.description}</p>
                ${isUnlocked ? '<div class="mt-2 md:mt-4 text-green-400 text-xs md:text-sm font-bold">✓ Unlocked</div>' : ''}
            </div>
        `;
    }).join('');
}

// ==================== MODAL FUNCTIONS ====================
let editingHabitId = null;

function openAddHabitModal() {
    editingHabitId = null;
    document.getElementById('modalTitle').textContent = 'Add New Habit';
    document.getElementById('habitForm').reset();
    document.getElementById('customDays').classList.add('hidden');
    document.getElementById('habitModal').classList.remove('hidden');
    document.getElementById('habitModal').classList.add('active');
}

function openEditHabitModal(habitId) {
    const habit = appData.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    editingHabitId = habitId;
    document.getElementById('modalTitle').textContent = 'Edit Habit';
    document.getElementById('habitName').value = habit.name;
    document.getElementById('habitIcon').value = habit.icon;
    document.getElementById('habitTarget').value = habit.target;
    
    const frequency = habit.frequency;
    if (Array.isArray(frequency)) {
        document.getElementById('habitFrequency').value = 'custom';
        document.getElementById('customDays').classList.remove('hidden');
        frequency.forEach(day => {
            const checkbox = document.querySelector(`.day-checkbox[value="${day}"]`);
            if (checkbox) checkbox.checked = true;
        });
    } else {
        document.getElementById('habitFrequency').value = frequency;
        document.getElementById('customDays').classList.add('hidden');
    }
    
    document.getElementById('habitModal').classList.remove('hidden');
    document.getElementById('habitModal').classList.add('active');
}

function closeHabitModal() {
    document.getElementById('habitModal').classList.add('hidden');
    document.getElementById('habitModal').classList.remove('active');
    editingHabitId = null;
    document.getElementById('habitForm').reset();
}

function saveHabit(event) {
    event.preventDefault();
    
    const name = document.getElementById('habitName').value;
    const icon = document.getElementById('habitIcon').value;
    const frequency = document.getElementById('habitFrequency').value;
    const target = document.getElementById('habitTarget').value;
    
    let finalFrequency = frequency;
    if (frequency === 'custom') {
        const selectedDays = Array.from(document.querySelectorAll('.day-checkbox:checked'))
            .map(cb => cb.value);
        if (selectedDays.length === 0) {
            alert('Please select at least one day');
            return;
        }
        finalFrequency = selectedDays;
    }
    
    if (editingHabitId) {
        editHabit(editingHabitId, name, icon, finalFrequency, target);
    } else {
        addHabit(name, icon, finalFrequency, target);
    }
    
    closeHabitModal();
}

function showLevelUpModal(level) {
    document.getElementById('levelUpNumber').textContent = level;
    document.getElementById('levelUpModal').classList.remove('hidden');
    document.getElementById('levelUpModal').classList.add('active');
    
    // Confetti
    confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
    });
}

function closeLevelUpModal() {
    document.getElementById('levelUpModal').classList.add('hidden');
    document.getElementById('levelUpModal').classList.remove('active');
}

// ==================== SIDEBAR TOGGLE (MOBILE) ====================
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburgerIcon = document.getElementById('hamburgerIcon');
    const closeIcon = document.getElementById('closeIcon');
    const body = document.body;
    
    if (sidebar.classList.contains('open')) {
        closeSidebar();
    } else {
        // Open sidebar
        sidebar.classList.add('open');
        overlay.classList.remove('hidden');
        overlay.classList.add('active');
        
        // Animate icons
        hamburgerIcon.classList.add('opacity-0', 'rotate-90');
        hamburgerIcon.classList.remove('opacity-100', 'rotate-0');
        closeIcon.classList.remove('opacity-0', 'rotate-90');
        closeIcon.classList.add('opacity-100', 'rotate-0');
        
        body.classList.add('sidebar-open');
    }
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburgerIcon = document.getElementById('hamburgerIcon');
    const closeIcon = document.getElementById('closeIcon');
    const body = document.body;
    
    // Close sidebar
    sidebar.classList.remove('open');
    overlay.classList.add('hidden');
    overlay.classList.remove('active');
    
    // Animate icons back
    hamburgerIcon.classList.remove('opacity-0', 'rotate-90');
    hamburgerIcon.classList.add('opacity-100', 'rotate-0');
    closeIcon.classList.remove('opacity-100', 'rotate-0');
    closeIcon.classList.add('opacity-0', 'rotate-90');
    
    body.classList.remove('sidebar-open');
}

// Close sidebar when clicking outside (on overlay)
function handleOverlayClick(event) {
    if (event.target.id === 'sidebarOverlay') {
        closeSidebar();
    }
}

// Close sidebar on window resize if switching to desktop
function handleResize() {
    if (window.innerWidth >= 768) {
        closeSidebar();
    }
}

// ==================== NAVIGATION ====================
function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.classList.add('hidden');
    });
    
    // Show selected page
    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        targetPage.classList.add('active');
    }
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll(`[data-page="${page}"]`).forEach(btn => {
        btn.classList.add('active');
    });
    
    // Render page content
    if (page === 'dashboard') {
        renderDashboard();
    } else if (page === 'habits') {
        renderHabitsList();
    } else if (page === 'progress') {
        renderProgress();
    } else if (page === 'badges') {
        renderBadges();
    }
}

function filterHabits(filter) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    renderHabitsList();
}

// ==================== ANIMATIONS ====================
function showXPGainAnimation(xp) {
    const badge = document.querySelector('.level-badge');
    if (!badge) return;
    
    const xpElement = document.createElement('div');
    xpElement.className = 'xp-gain';
    xpElement.textContent = `+${xp} XP`;
    xpElement.style.position = 'absolute';
    xpElement.style.left = '50%';
    xpElement.style.top = '50%';
    xpElement.style.transform = 'translate(-50%, -50%)';
    xpElement.style.zIndex = '1000';
    xpElement.style.pointerEvents = 'none';
    
    badge.style.position = 'relative';
    badge.appendChild(xpElement);
    
    setTimeout(() => {
        xpElement.remove();
    }, 1500);
}

function playCheckAnimation(habitId) {
    const habitCard = document.querySelector(`[data-habit-id="${habitId}"]`);
    if (!habitCard) return;
    
    habitCard.classList.add('check-animation');
    setTimeout(() => {
        habitCard.classList.remove('check-animation');
    }, 500);
}

// ==================== EVENT LISTENERS ====================
document.getElementById('habitFrequency').addEventListener('change', function() {
    const customDays = document.getElementById('customDays');
    if (this.value === 'custom') {
        customDays.classList.remove('hidden');
    } else {
        customDays.classList.add('hidden');
    }
});

// Handle window resize to close sidebar on desktop
window.addEventListener('resize', handleResize);

// Handle escape key to close sidebar
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.classList.contains('open')) {
            closeSidebar();
        }
    }
});

// ==================== MOTIVATIONAL QUOTES ====================
const MOTIVATIONAL_QUOTES = [
    { text: "Konsistensi adalah kunci kesuksesan. Lanjutkan perjalananmu!", author: "HabitHero" },
    { text: "Setiap langkah kecil membawa kita lebih dekat ke tujuan besar!", author: "Motivasi Harian" },
    { text: "Kamu lebih kuat dari yang kamu kira. Terus semangat! 💪", author: "HabitHero" },
    { text: "Hari ini adalah kesempatan baru untuk menjadi versi terbaik dirimu!", author: "Inspirasi" },
    { text: "Progress, bukan perfection. Setiap usaha adalah kemenangan! ✨", author: "HabitHero" },
    { text: "Streak kamu sudah luar biasa! Pertahankan momentum! 🔥", author: "Support System" },
    { text: "Kebiasaan baik adalah investasi terbaik untuk masa depanmu!", author: "HabitHero" },
    { text: "Jangan menyerah sekarang, kamu sudah datang sejauh ini! 🌟", author: "Motivasi" },
    { text: "Setiap habit yang kamu selesaikan adalah tanda kekuatanmu!", author: "HabitHero" },
    { text: "Kamu adalah pahlawan kebiasaan sejati! Tetap menginspirasi! 🦸", author: "HabitHero" }
];

function getRandomQuote() {
    return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
}

function showMotivationalQuote() {
    // Show quote randomly (20% chance) or based on achievements
    const shouldShow = Math.random() < 0.3 || appData.habits.length === 0;
    
    if (shouldShow && appData.habits.length > 0) {
        const quote = getRandomQuote();
        const quoteText = document.getElementById('quoteText');
        const quoteAuthor = document.getElementById('quoteAuthor');
        const quoteContent = document.getElementById('quoteContent');
        const quoteModal = document.getElementById('quoteModal');
        
        if (quoteText && quoteAuthor && quoteContent && quoteModal) {
            quoteText.textContent = quote.text;
            quoteAuthor.textContent = `— ${quote.author}`;
            quoteModal.classList.remove('hidden');
            quoteModal.classList.add('active');
            
            setTimeout(() => {
                quoteContent.classList.add('show');
            }, 10);
        }
    }
}

function closeQuoteModal() {
    const quoteModal = document.getElementById('quoteModal');
    const quoteContent = document.getElementById('quoteContent');
    if (quoteModal && quoteContent) {
        quoteContent.classList.remove('show');
        setTimeout(() => {
            quoteModal.classList.add('hidden');
            quoteModal.classList.remove('active');
        }, 300);
    }
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(type, title, message, duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const icons = {
        success: '✅',
        warning: '⚠️',
        error: '❌',
        info: 'ℹ️'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after duration
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, duration);
}

// ==================== CELEBRATION POP-UP ====================
function showCelebrationPopup(habit, xp, streak) {
    const modal = document.getElementById('celebrationModal');
    const content = document.getElementById('celebrationContent');
    const title = document.getElementById('celebrationTitle');
    const message = document.getElementById('celebrationMessage');
    const emoji = document.getElementById('celebrationEmoji');
    
    if (!modal || !content || !title || !message || !emoji) return;
    
    // Determine celebration message based on streak
    let celebrationMsg = "Keep up the great work!";
    let celebrationEmoji = "⭐";
    
    if (streak >= 100) {
        celebrationMsg = "WOW! Streak 100+ hari! Kamu luar biasa! 🚀";
        celebrationEmoji = "👑";
    } else if (streak >= 30) {
        celebrationMsg = "Amazing! Streak 30+ hari! Kamu hebat! 💪";
        celebrationEmoji = "🏆";
    } else if (streak >= 7) {
        celebrationMsg = "Great job! Streak 7+ hari! Tetap semangat! 🔥";
        celebrationEmoji = "✨";
    } else if (streak === 1) {
        celebrationMsg = "Awal yang bagus! Mari jaga momentum! 🌟";
        celebrationEmoji = "🎯";
    }
    
    title.textContent = `${habit.icon} ${habit.name} Completed!`;
    message.textContent = celebrationMsg;
    emoji.textContent = celebrationEmoji;
    
    modal.classList.remove('hidden');
    modal.classList.add('active');
    
    setTimeout(() => {
        content.classList.add('show');
    }, 10);
    
    // Confetti
    confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899']
    });
    
    // Floating emojis
    createFloatingEmojis(['🎉', '✨', '⭐'], 5);
}

function closeCelebrationModal() {
    const modal = document.getElementById('celebrationModal');
    const content = document.getElementById('celebrationContent');
    if (modal && content) {
        content.classList.remove('show');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('active');
        }, 300);
    }
}

// ==================== FLOATING EMOJIS ====================
function createFloatingEmojis(emojis, count = 5) {
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const emoji = document.createElement('div');
            emoji.className = 'floating-emoji';
            emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            emoji.style.left = `${Math.random() * 100}%`;
            emoji.style.top = `${Math.random() * 100}%`;
            document.body.appendChild(emoji);
            
            setTimeout(() => {
                emoji.remove();
            }, 2000);
        }, i * 100);
    }
}

// ==================== WELCOME SCREEN ====================
function showWelcomeScreen() {
    const welcomeScreen = document.getElementById('welcomeScreen');
    if (!welcomeScreen) return;
    
    // Check if user has seen welcome screen
    const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
    
    if (!hasSeenWelcome && appData.habits.length === 0) {
        welcomeScreen.classList.remove('hidden');
        welcomeScreen.classList.add('active');
    }
}

function closeWelcomeScreen() {
    const welcomeScreen = document.getElementById('welcomeScreen');
    if (welcomeScreen) {
        welcomeScreen.classList.add('hidden');
        welcomeScreen.classList.remove('active');
        localStorage.setItem('hasSeenWelcome', 'true');
        
        // Small celebration
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    }
}

// ==================== CHARACTER REACTIONS ====================
function triggerCharacterReaction(type) {
    const character = document.getElementById('characterAvatar');
    const characterDisplay = document.getElementById('characterDisplay');
    
    const reactions = {
        happy: () => {
            if (character) character.classList.add('character-happy');
            if (characterDisplay) characterDisplay.classList.add('character-happy');
            setTimeout(() => {
                if (character) character.classList.remove('character-happy');
                if (characterDisplay) characterDisplay.classList.remove('character-happy');
            }, 600);
        },
        excited: () => {
            if (character) character.classList.add('character-excited');
            if (characterDisplay) characterDisplay.classList.add('character-excited');
            setTimeout(() => {
                if (character) character.classList.remove('character-excited');
                if (characterDisplay) characterDisplay.classList.remove('character-excited');
            }, 800);
        },
        sad: () => {
            if (character) character.classList.add('character-sad');
            if (characterDisplay) characterDisplay.classList.add('character-sad');
            setTimeout(() => {
                if (character) character.classList.remove('character-sad');
                if (characterDisplay) characterDisplay.classList.remove('character-sad');
            }, 500);
        }
    };
    
    if (reactions[type]) {
        reactions[type]();
    }
}

// ==================== STREAK WARNING ====================
function checkStreakWarnings() {
    const today = getCurrentDate();
    const dayOfWeek = new Date().getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    appData.habits.forEach(habit => {
        if (habit.currentStreak >= 3) {
            // Check if this habit should be active today
            const frequency = habit.frequency;
            let isActiveToday = false;
            
            if (frequency === 'daily') isActiveToday = true;
            else if (frequency === 'weekdays') isActiveToday = dayOfWeek >= 1 && dayOfWeek <= 5;
            else if (frequency === 'weekends') isActiveToday = dayOfWeek === 0 || dayOfWeek === 6;
            else if (Array.isArray(frequency)) {
                isActiveToday = frequency.includes(dayNames[dayOfWeek]);
            }
            
            // Check if not completed today
            if (isActiveToday) {
                const todayCompletions = habit.completions.filter(c => c.date === today);
                if (todayCompletions.length < habit.target) {
                    // Show warning only once per day for this habit
                    const warningKey = `streakWarning_${habit.id}_${today}`;
                    if (!localStorage.getItem(warningKey)) {
                        if (habit.currentStreak >= 7) {
                            showStreakWarning(habit);
                            localStorage.setItem(warningKey, 'true');
                        }
                    }
                }
            }
        }
    });
}

function showStreakWarning(habit) {
    const modal = document.getElementById('streakWarningModal');
    const content = document.getElementById('streakWarningContent');
    const message = document.getElementById('streakWarningMessage');
    
    if (!modal || !content || !message) return;
    
    message.textContent = `Jangan putus streak ${habit.name}! Kamu sudah ${habit.currentStreak} hari! 🎯`;
    
    modal.classList.remove('hidden');
    modal.classList.add('active');
    
    setTimeout(() => {
        content.classList.add('show');
    }, 10);
    
    triggerCharacterReaction('sad');
}

function closeStreakWarning() {
    const modal = document.getElementById('streakWarningModal');
    const content = document.getElementById('streakWarningContent');
    if (modal && content) {
        content.classList.remove('show');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('active');
        }, 300);
    }
}

// ==================== DAILY MOTIVATION MESSAGE ====================
function getDailyMotivation() {
    const today = getCurrentDate();
    const lastMotivationDate = localStorage.getItem('lastMotivationDate');
    
    // Show motivation once per day
    if (lastMotivationDate !== today) {
        const messages = [
            { emoji: "🌅", text: "Selamat pagi! Hari baru, kesempatan baru untuk menjadi lebih baik!" },
            { emoji: "💪", text: "Kamu punya kekuatan untuk menyelesaikan semua habit hari ini!" },
            { emoji: "✨", text: "Setiap habit yang kamu selesaikan adalah kemenangan kecil!" },
            { emoji: "🔥", text: "Jaga streak-mu! Kamu lebih kuat dari yang kamu kira!" },
            { emoji: "🚀", text: "Mari mulai perjalanan menuju versi terbaik dirimu hari ini!" }
        ];
        
        const msg = messages[Math.floor(Math.random() * messages.length)];
        localStorage.setItem('lastMotivationDate', today);
        
        // Show as toast in the morning (before 12 PM)
        const hour = new Date().getHours();
        if (hour < 12) {
            setTimeout(() => {
                showToast('info', msg.emoji + ' Daily Motivation', msg.text, 5000);
            }, 2000);
        }
    }
}

// ==================== INITIALIZATION ====================
function init() {
    loadFromLocalStorage();
    resetDailyQuestsIfNeeded();
    updateXPDisplay();
    updateCharacter();
    renderDashboard();
    renderHabitsList();
    renderBadges();
    
    // Check for initial badges
    checkBadges();
    
    // Ensure sidebar is closed on mobile by default
    if (window.innerWidth < 768) {
        closeSidebar();
    }
    
    // Show welcome screen for new users
    showWelcomeScreen();
    
    // Show daily motivation
    getDailyMotivation();
    
    // Check streak warnings (after a delay)
    setTimeout(() => {
        checkStreakWarnings();
    }, 3000);
    
    // Show motivational quote on load (20% chance)
    if (appData.habits.length > 0 && Math.random() < 0.2) {
        setTimeout(() => {
            showMotivationalQuote();
        }, 1000);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);

