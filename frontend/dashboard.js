// Dashboard functionality

const API_BASE = '/api';

// DOM Elements
const logoutBtn = document.getElementById('logout-btn');
const loadingElement = document.getElementById('loading');
const emptyState = document.getElementById('empty-state');
const meetingsGrid = document.getElementById('meetings-grid');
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

    // Load meetings
    loadMeetings();
});

// Load meetings from API
async function loadMeetings() {
    try {
        showLoading();

        const response = await fetch(`${API_BASE}/meetings/history`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.status === 401) {
            logout();
            return;
        }

        const meetings = await response.json();

        if (response.ok) {
            displayMeetings(meetings);
        } else {
            showError(meetings.error || 'Failed to load meetings');
        }
    } catch (error) {
        console.error('Load meetings error:', error);
        showError('Failed to load meetings. Please try again.');
    }
}

// Display meetings in grid
function displayMeetings(meetings) {
    hideLoading();

    if (meetings.length === 0) {
        emptyState.style.display = 'block';
        meetingsGrid.style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    meetingsGrid.style.display = 'grid';

    meetingsGrid.innerHTML = meetings.map(meeting => `
        <div class="meeting-card" onclick="viewMeeting(${meeting.id})">
            <h3>${escapeHtml(meeting.title || 'Untitled Meeting')}</h3>
            <p>${escapeHtml(meeting.summary.substring(0, 150))}...</p>
            <div class="meeting-meta">
                <span>${formatDate(meeting.created_at)}</span>
                <span class="action-count">${meeting.action_items.length} action${meeting.action_items.length !== 1 ? 's' : ''}</span>
            </div>
        </div>
    `).join('');
}

// View individual meeting
function viewMeeting(meetingId) {
    window.location.href = `/result?id=${meetingId}`;
}

// Show/hide loading states
function showLoading() {
    loadingElement.style.display = 'block';
    emptyState.style.display = 'none';
    meetingsGrid.style.display = 'none';
    errorMessage.style.display = 'none';
}

function hideLoading() {
    loadingElement.style.display = 'none';
}

function showError(message) {
    hideLoading();
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    emptyState.style.display = 'none';
    meetingsGrid.style.display = 'none';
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
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}