// Result page functionality

const API_BASE = '/api';

// DOM Elements
const logoutBtn = document.getElementById('logout-btn');
const meetingTitleElement = document.getElementById('meeting-title');
const loadingElement = document.getElementById('loading');
const resultData = document.getElementById('result-data');
const summaryText = document.getElementById('summary-text');
const actionItemsList = document.getElementById('action-items-list');
const originalText = document.getElementById('original-text');
const createdDate = document.getElementById('created-date');
const errorMessage = document.getElementById('error-message');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!getToken()) {
        window.location.href = '/';
        return;
    }

    // Set up logout
    logoutBtn.addEventListener('click', logout);

    // Load meeting data
    loadMeetingData();
});

// Load meeting data
async function loadMeetingData() {
    try {
        // Check for latest result from summarize page
        const latestResult = sessionStorage.getItem('quickmeet_latest_result');
        const originalTextData = sessionStorage.getItem('quickmeet_original_text');

        if (latestResult) {
            // Display latest result
            const data = JSON.parse(latestResult);
            displayMeetingData(data, originalTextData);
            
            // Clear session storage
            sessionStorage.removeItem('quickmeet_latest_result');
            sessionStorage.removeItem('quickmeet_original_text');
            return;
        }

        // Check for meeting ID in URL
        const urlParams = new URLSearchParams(window.location.search);
        const meetingId = urlParams.get('id');

        if (!meetingId) {
            showError('No meeting data found. Please create a new summary.');
            return;
        }

        // Fetch meeting from API
        const response = await fetch(`${API_BASE}/meetings/${meetingId}`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.status === 401) {
            logout();
            return;
        }

        if (response.status === 404) {
            showError('Meeting not found.');
            return;
        }

        const data = await response.json();

        if (response.ok) {
            displayMeetingData(data, data.meeting_text);
        } else {
            showError(data.error || 'Failed to load meeting');
        }
    } catch (error) {
        console.error('Load meeting error:', error);
        showError('Failed to load meeting data.');
    }
}

// Display meeting data
function displayMeetingData(data, originalTextData) {
    hideLoading();
    
    // Set title
    meetingTitleElement.textContent = data.title || 'Meeting Summary';
    document.title = `${data.title || 'Meeting Summary'} - QuickMeet`;

    // Set summary
    summaryText.textContent = data.summary;

    // Set action items
    actionItemsList.innerHTML = data.action_items.map(item => 
        `<li>${escapeHtml(item)}</li>`
    ).join('');

    // Set original text if available
    if (originalTextData) {
        originalText.textContent = originalTextData;
    } else {
        // Hide original notes section if not available
        document.querySelector('.original-notes').parentElement.style.display = 'none';
    }

    // Set created date
    if (data.created_at) {
        createdDate.textContent = formatDate(data.created_at);
    } else {
        createdDate.textContent = 'Just now';
    }

    // Show result data
    resultData.style.display = 'block';
}

// Show/hide states
function hideLoading() {
    loadingElement.style.display = 'none';
}

function showError(message) {
    hideLoading();
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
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

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}