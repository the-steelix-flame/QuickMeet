// Authentication functionality for index.html

const API_BASE = '/api';

// DOM Elements
const tabButtons = document.querySelectorAll('.tab-button');
const authForms = document.querySelectorAll('.auth-form');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    if (getToken()) {
        window.location.href = '/dashboard';
        return;
    }

    // Set up tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });

    // Set up form submissions
    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignup);
});

// Tab switching
function switchTab(tabName) {
    // Update tab buttons
    tabButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update forms
    authForms.forEach(form => {
        form.classList.toggle('active', form.id === `${tabName}-form`);
    });

    // Clear error messages
    clearErrors();
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            setToken(data.token);
            setUser(data.user);
            window.location.href = '/dashboard';
        } else {
            showError('login-error', data.error);
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('login-error', 'Login failed. Please try again.');
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    // Validate passwords match
    if (password !== confirmPassword) {
        showError('signup-error', 'Passwords do not match');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            setToken(data.token);
            setUser(data.user);
            window.location.href = '/dashboard';
        } else {
            showError('signup-error', data.error);
        }
    } catch (error) {
        console.error('Signup error:', error);
        showError('signup-error', 'Signup failed. Please try again.');
    }
}

// Utility functions
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
}

function setToken(token) {
    localStorage.setItem('quickmeet_token', token);
}

function getToken() {
    return localStorage.getItem('quickmeet_token');
}

function setUser(user) {
    localStorage.setItem('quickmeet_user', JSON.stringify(user));
}

function getUser() {
    const user = localStorage.getItem('quickmeet_user');
    return user ? JSON.parse(user) : null;
}

function logout() {
    localStorage.removeItem('quickmeet_token');
    localStorage.removeItem('quickmeet_user');
    window.location.href = '/';
}