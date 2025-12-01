// Home page functionality (Topic selection with enhanced features)

let selectedTopic = '';

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Display user name
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}!`;

    // Load quiz history
    loadQuizHistory();

    // Load leaderboard
    loadLeaderboard();

    // Initialize theme
    initializeTheme();

    // Handle logout
    document.getElementById('logoutBtn').addEventListener('click', function() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
    });

    // Handle theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Handle topic selection - open difficulty modal
    const startButtons = document.querySelectorAll('.btn-start');
    startButtons.forEach(button => {
        button.addEventListener('click', function() {
            selectedTopic = this.getAttribute('data-topic');
            openDifficultyModal(selectedTopic);
        });
    });

    // Handle difficulty selection
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    difficultyButtons.forEach(button => {
        button.addEventListener('click', function() {
            const difficulty = this.getAttribute('data-difficulty');
            const timerEnabled = document.getElementById('enableTimer').checked;
            startQuiz(selectedTopic, difficulty, timerEnabled);
        });
    });

    // Handle modal close
    document.getElementById('closeModal').addEventListener('click', closeDifficultyModal);

    // Close modal on outside click
    document.getElementById('difficultyModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeDifficultyModal();
        }
    });
});

// Theme Functions
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
}

// Modal Functions
function openDifficultyModal(topic) {
    document.getElementById('selectedTopicName').textContent = topic;
    document.getElementById('difficultyModal').classList.remove('hidden');
    document.getElementById('enableTimer').checked = false;
}

function closeDifficultyModal() {
    document.getElementById('difficultyModal').classList.add('hidden');
}

function startQuiz(topic, difficulty, timerEnabled) {
    localStorage.setItem('selectedTopic', topic);
    localStorage.setItem('quizDifficulty', difficulty);
    localStorage.setItem('timerEnabled', timerEnabled);
    window.location.href = 'quiz.html';
}

// Quiz History
function loadQuizHistory() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const historyContainer = document.getElementById('quizHistory');
    
    if (!currentUser.quizHistory || currentUser.quizHistory.length === 0) {
        historyContainer.innerHTML = '<p class="no-history">No quizzes taken yet. Start your first quiz!</p>';
        return;
    }

    // Display recent quiz history (last 5)
    const recentHistory = currentUser.quizHistory.slice(-5).reverse();
    
    let historyHTML = '<div class="history-list">';
    
    recentHistory.forEach(quiz => {
        const percentage = Math.round((quiz.score / quiz.total) * 100);
        const statusClass = percentage >= 70 ? 'success' : percentage >= 50 ? 'warning' : 'danger';
        const difficultyBadge = quiz.difficulty ? `<span class="diff-badge ${quiz.difficulty}">${quiz.difficulty}</span>` : '';
        
        historyHTML += `
            <div class="history-item ${statusClass}">
                <div class="history-info">
                    <strong>${quiz.topic}</strong>
                    ${difficultyBadge}
                    <p class="history-date">${new Date(quiz.date).toLocaleDateString()} at ${new Date(quiz.date).toLocaleTimeString()}</p>
                </div>
                <div class="history-score">
                    <div class="score-big">${quiz.score}/${quiz.total}</div>
                    <div class="score-percent">${percentage}%</div>
                </div>
            </div>
        `;
    });
    
    historyHTML += '</div>';
    historyContainer.innerHTML = historyHTML;
}

// Leaderboard
function loadLeaderboard() {
    const leaderboardContainer = document.getElementById('leaderboard');
    const allUsers = JSON.parse(localStorage.getItem('users')) || [];
    
    // Calculate best scores for each user
    const userScores = [];
    
    allUsers.forEach(user => {
        if (user.quizHistory && user.quizHistory.length > 0) {
            // Get best score for each user
            let totalScore = 0;
            let totalQuizzes = user.quizHistory.length;
            
            user.quizHistory.forEach(quiz => {
                totalScore += (quiz.score / quiz.total) * 100;
            });
            
            const avgScore = Math.round(totalScore / totalQuizzes);
            
            userScores.push({
                name: user.name,
                avgScore: avgScore,
                totalQuizzes: totalQuizzes,
                bestScore: Math.max(...user.quizHistory.map(q => Math.round((q.score / q.total) * 100)))
            });
        }
    });
    
    if (userScores.length === 0) {
        leaderboardContainer.innerHTML = '<p class="no-history">No scores yet. Be the first!</p>';
        return;
    }
    
    // Sort by average score
    userScores.sort((a, b) => b.avgScore - a.avgScore);
    
    // Take top 5
    const topScores = userScores.slice(0, 5);
    
    let leaderboardHTML = '<div class="leaderboard-list">';
    
    topScores.forEach((user, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;
        
        leaderboardHTML += `
            <div class="leaderboard-item">
                <div class="rank">${medal}</div>
                <div class="player-info">
                    <strong>${user.name}</strong>
                    <span class="quiz-count">${user.totalQuizzes} quizzes</span>
                </div>
                <div class="player-score">
                    <div class="avg-score">${user.avgScore}%</div>
                    <div class="best-score">Best: ${user.bestScore}%</div>
                </div>
            </div>
        `;
    });
    
    leaderboardHTML += '</div>';
    leaderboardContainer.innerHTML = leaderboardHTML;
}
