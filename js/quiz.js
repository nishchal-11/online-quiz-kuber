// Quiz functionality with Google Gemini API Integration

let currentQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let startTime;
let timerInterval;
let questionTimerInterval;
let questionTimeLeft = 60;
let isTimerEnabled = false;
let currentDifficulty = 'medium';

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Get selected topic and settings
    const selectedTopic = localStorage.getItem('selectedTopic');
    if (!selectedTopic) {
        window.location.href = 'home.html';
        return;
    }

    // Get difficulty and timer settings
    currentDifficulty = localStorage.getItem('quizDifficulty') || 'medium';
    isTimerEnabled = localStorage.getItem('timerEnabled') === 'true';

    // Display topic name with difficulty
    document.getElementById('topicName').textContent = `${selectedTopic} (${currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1)})`;

    // Initialize theme
    initializeTheme();

    // Initialize quiz
    initializeQuiz(selectedTopic, currentDifficulty);
});

function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
}

async function initializeQuiz(topic, difficulty) {
    // Show loading state
    document.getElementById('loadingState').classList.remove('hidden');
    document.getElementById('questionContainer').classList.add('hidden');

    try {
        // Use the API to generate questions with difficulty
        console.log('Fetching questions for topic:', topic, 'Difficulty:', difficulty);
        currentQuestions = await window.QuizAPI.getQuestions(topic, difficulty);
        
        if (!currentQuestions || currentQuestions.length === 0) {
            throw new Error('No questions received');
        }

        console.log('Received', currentQuestions.length, 'questions');

        // Initialize user answers array
        userAnswers = new Array(currentQuestions.length).fill(null);

        // Hide loading, show quiz
        document.getElementById('loadingState').classList.add('hidden');
        document.getElementById('questionContainer').classList.remove('hidden');

        // Start total timer
        startTimer();

        // Display first question
        displayQuestion(0);

        // Setup navigation
        setupNavigation();

    } catch (error) {
        console.error('Error initializing quiz:', error);
        
        // Try fallback questions
        console.log('Using fallback questions...');
        currentQuestions = window.QuizAPI.getFallbackQuestions(topic);
        
        if (currentQuestions && currentQuestions.length > 0) {
            userAnswers = new Array(currentQuestions.length).fill(null);
            document.getElementById('loadingState').classList.add('hidden');
            document.getElementById('questionContainer').classList.remove('hidden');
            startTimer();
            displayQuestion(0);
            setupNavigation();
        } else {
            alert('Failed to load questions. Please try again.');
            window.location.href = 'home.html';
        }
    }
}

function displayQuestion(index) {
    currentQuestionIndex = index;
    const question = currentQuestions[index];

    // Update question counter
    document.getElementById('questionCounter').textContent = `Question ${index + 1}/${currentQuestions.length}`;

    // Update progress bar
    const progress = ((index + 1) / currentQuestions.length) * 100;
    document.getElementById('progressFill').style.width = progress + '%';

    // Display question text
    document.getElementById('questionText').textContent = `${index + 1}. ${question.question}`;

    // Start question timer if enabled
    if (isTimerEnabled) {
        startQuestionTimer();
    }

    // Display options
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, i) => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'option-btn';
        optionBtn.textContent = option;
        
        // Check if this option was previously selected
        if (userAnswers[index] === option) {
            optionBtn.classList.add('selected');
        }

        optionBtn.addEventListener('click', function() {
            // Remove selected class from all options
            optionsContainer.querySelectorAll('.option-btn').forEach(btn => {
                btn.classList.remove('selected');
            });
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Store answer
            userAnswers[index] = option;
        });

        optionsContainer.appendChild(optionBtn);
    });

    // Update navigation buttons
    updateNavigationButtons();
}

function setupNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');

    prevBtn.addEventListener('click', function() {
        if (currentQuestionIndex > 0) {
            displayQuestion(currentQuestionIndex - 1);
        }
    });

    nextBtn.addEventListener('click', function() {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            displayQuestion(currentQuestionIndex + 1);
        }
    });

    submitBtn.addEventListener('click', function() {
        submitQuiz();
    });
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');

    // Disable previous button on first question
    prevBtn.disabled = currentQuestionIndex === 0;

    // Show submit button on last question
    if (currentQuestionIndex === currentQuestions.length - 1) {
        nextBtn.classList.add('hidden');
        submitBtn.classList.remove('hidden');
    } else {
        nextBtn.classList.remove('hidden');
        submitBtn.classList.add('hidden');
    }
}

function startTimer() {
    startTime = Date.now();
    
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        document.getElementById('timeDisplay').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function startQuestionTimer() {
    // Clear any existing question timer
    if (questionTimerInterval) {
        clearInterval(questionTimerInterval);
    }
    
    questionTimeLeft = 60;
    updateQuestionTimerDisplay();
    
    questionTimerInterval = setInterval(() => {
        questionTimeLeft--;
        updateQuestionTimerDisplay();
        
        if (questionTimeLeft <= 0) {
            clearInterval(questionTimerInterval);
            // Auto-move to next question or submit
            if (currentQuestionIndex < currentQuestions.length - 1) {
                displayQuestion(currentQuestionIndex + 1);
            } else {
                submitQuiz();
            }
        }
    }, 1000);
}

function updateQuestionTimerDisplay() {
    const timerElement = document.getElementById('questionTimer');
    if (timerElement) {
        timerElement.textContent = `⏱️ ${questionTimeLeft}s`;
        
        // Change color based on time left
        if (questionTimeLeft <= 10) {
            timerElement.classList.add('timer-danger');
        } else if (questionTimeLeft <= 30) {
            timerElement.classList.add('timer-warning');
            timerElement.classList.remove('timer-danger');
        } else {
            timerElement.classList.remove('timer-warning', 'timer-danger');
        }
    }
}

function submitQuiz() {
    // Check if all questions are answered
    const unanswered = userAnswers.filter(a => a === null).length;
    
    if (unanswered > 0) {
        if (!confirm(`You have ${unanswered} unanswered question(s). Do you want to submit anyway?`)) {
            return;
        }
    }

    // Stop timers
    clearInterval(timerInterval);
    if (questionTimerInterval) {
        clearInterval(questionTimerInterval);
    }
    const timeTaken = document.getElementById('timeDisplay').textContent;

    // Calculate score
    let score = 0;
    currentQuestions.forEach((q, index) => {
        if (userAnswers[index] === q.correct) {
            score++;
        }
    });

    // Get selected topic and difficulty
    const selectedTopic = localStorage.getItem('selectedTopic');
    const difficulty = localStorage.getItem('quizDifficulty') || 'medium';

    // Prepare results
    const results = {
        topic: selectedTopic,
        difficulty: difficulty,
        score: score,
        total: currentQuestions.length,
        questions: currentQuestions,
        userAnswers: userAnswers,
        timeTaken: timeTaken,
        timerEnabled: isTimerEnabled,
        date: new Date().toISOString()
    };

    // Save to user history
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser.quizHistory) {
        currentUser.quizHistory = [];
    }
    
    currentUser.quizHistory.push({
        topic: selectedTopic,
        difficulty: difficulty,
        score: score,
        total: currentQuestions.length,
        date: new Date().toISOString()
    });

    // Update user in users array
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }

    // Store results and redirect
    localStorage.setItem('quizResults', JSON.stringify(results));
    window.location.href = 'results.html';
}
