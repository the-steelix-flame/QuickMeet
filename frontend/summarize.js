// Summarize functionality

const API_BASE = '/api';

// DOM Elements
const logoutBtn = document.getElementById('logout-btn');
const summarizeForm = document.getElementById('summarize-form');
const meetingTitle = document.getElementById('meeting-title');
const meetingText = document.getElementById('meeting-text');
const charCount = document.getElementById('char-count');
const submitBtn = document.getElementById('submit-btn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');
const errorMessage = document.getElementById('error-message');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!getToken()) {
        window.location.href = '/';
        return;
    }

    // Set up event listeners
    logoutBtn.addEventListener('click', logout);
    summarizeForm.addEventListener('submit', handleSummarize);
    meetingText.addEventListener('input', updateCharCount);

    // Initialize character count
    updateCharCount();
});

// Handle form submission
async function handleSummarize(e) {
    e.preventDefault();
    clearError();

    const title = meetingTitle.value.trim();
    const text = meetingText.value.trim();

    if (!text) {
        showError('Please enter meeting notes');
        return;
    }

    if (text.length > 10000) {
        showError('Meeting notes are too long (maximum 10,000 characters)');
        return;
    }

    try {
        // Show loading state
        setLoadingState(true);

        const response = await fetch(`${API_BASE}/meetings/summarize`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getToken()}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title || undefined,
                meetingText: text,
            }),
        });

        if (response.status === 401) {
            logout();
            return;
        }

        const data = await response.json();

        if (response.ok) {
            // Store result data for result page
            sessionStorage.setItem('quickmeet_latest_result', JSON.stringify(data));
            sessionStorage.setItem('quickmeet_original_text', text);
            window.location.href = '/result';
        } else {
            showError(data.error || 'Failed to summarize meeting');
        }
    } catch (error) {
        console.error('Summarize error:', error);
        showError('Failed to process meeting. Please check your internet connection and try again.');
    } finally {
        setLoadingState(false);
    }
}

// Update character count
function updateCharCount() {
    const count = meetingText.value.length;
    charCount.textContent = count.toLocaleString();
    
    // Change color if approaching limit
    if (count > 9000) {
        charCount.style.color = '#dc2626';
    } else if (count > 8000) {
        charCount.style.color = '#f59e0b';
    } else {
        charCount.style.color = '#6b7280';
    }
}

// Loading state management
function setLoadingState(loading) {
    if (loading) {
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
    } else {
        submitBtn.disabled = false;
        btnText.style.display = 'block';
        btnLoading.style.display = 'none';
    }
}

// Error handling
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearError() {
    errorMessage.style.display = 'none';
}

// Utility functions
function getToken() {
    return localStorage.getItem('quickmeet_token');
}

function logout() {
    localStorage.removeItem('quickmeet_token');
    localStorage.removeItem('quickmeet_user');
    window.location.href = '/';
}