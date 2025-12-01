// Authentication functionality

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginFormElement');
    const signupForm = document.getElementById('signupFormElement');
    const showSignupLink = document.getElementById('showSignup');
    const showLoginLink = document.getElementById('showLogin');
    const loginContainer = document.getElementById('loginForm');
    const signupContainer = document.getElementById('signupForm');

    // Toggle between login and signup forms
    showSignupLink.addEventListener('click', function(e) {
        e.preventDefault();
        loginContainer.classList.add('hidden');
        signupContainer.classList.remove('hidden');
        clearMessages();
    });

    showLoginLink.addEventListener('click', function(e) {
        e.preventDefault();
        signupContainer.classList.add('hidden');
        loginContainer.classList.remove('hidden');
        clearMessages();
    });

    // Handle Login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Find user
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Set current user session
            localStorage.setItem('currentUser', JSON.stringify(user));
            showSuccess('Login successful! Redirecting...');
            
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 1000);
        } else {
            showError('Invalid email or password!');
        }
    });

    // Handle Signup
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        // Validation
        if (password.length < 6) {
            showError('Password must be at least 6 characters long!');
            return;
        }

        if (password !== confirmPassword) {
            showError('Passwords do not match!');
            return;
        }

        // Get existing users
        const users = JSON.parse(localStorage.getItem('users')) || [];

        // Check if user already exists
        if (users.find(u => u.email === email)) {
            showError('User with this email already exists!');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            quizHistory: [],
            createdAt: new Date().toISOString()
        };

        // Add user to array and save
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        showSuccess('Account created successfully! Please login.');

        // Reset form and switch to login
        signupForm.reset();
        setTimeout(() => {
            signupContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
            clearMessages();
        }, 1500);
    });

    // Helper functions
    function showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        successDiv.classList.add('hidden');
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');

        setTimeout(() => {
            errorDiv.classList.add('hidden');
        }, 3000);
    }

    function showSuccess(message) {
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        errorDiv.classList.add('hidden');
        successDiv.textContent = message;
        successDiv.classList.remove('hidden');
    }

    function clearMessages() {
        document.getElementById('errorMessage').classList.add('hidden');
        document.getElementById('successMessage').classList.add('hidden');
    }
});
