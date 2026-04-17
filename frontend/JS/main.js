// Main JavaScript file for Event Booking System

// Global variables
let currentUser = null;
let allEvents = [];
let filteredEvents = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    checkAuthStatus();
    if (document.getElementById('featuredEvents')) {
        loadFeaturedEvents();
    }
    setupEventListeners();
    setupSmoothScrolling();
}

// Check if user is logged in
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        currentUser = JSON.parse(user);
        updateUIForLoggedInUser();
    } else {
        updateUIForLoggedOutUser();
    }
}

// Update UI for logged in user
function updateUIForLoggedInUser() {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.style.display = 'none';
    
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) registerBtn.style.display = 'none';
    
    const userMenu = document.getElementById('userMenu');
    if (userMenu) userMenu.style.display = 'block';
    
    const userName = document.getElementById('userName');
    if (userName) userName.textContent = currentUser.name;
}

// Update UI for logged out user
function updateUIForLoggedOutUser() {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.style.display = 'block';
    
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) registerBtn.style.display = 'block';
    
    const userMenu = document.getElementById('userMenu');
    if (userMenu) userMenu.style.display = 'none';
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(searchEvents, 300));
    }
    
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterEventsByCategory);
    }

    // Form submissions
    const loginForm = document.getElementById('loginFormData');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const registerForm = document.getElementById('registerFormData');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// Setup smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Load featured events
async function loadFeaturedEvents() {
    try {
        showLoading('Loading events...');
        const response = await fetch('/api/events?featured=true&limit=6');

        if (!response.ok) {
            throw new Error('Failed to load events');
        }

        const data = await response.json();
        allEvents = data.events;
        filteredEvents = allEvents;

        displayEvents(allEvents);
    } catch (error) {
        console.error('Error loading events:', error);
        showError('Failed to load events. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Load all events
async function loadAllEvents() {
    try {
        showLoading('Loading all events...');
        const response = await fetch('/api/events');

        if (!response.ok) {
            throw new Error('Failed to load events');
        }

        const data = await response.json();
        allEvents = data.events;
        filteredEvents = allEvents;

        displayEvents(allEvents);
        scrollToEvents();
    } catch (error) {
        console.error('Error loading events:', error);
        showError('Failed to load events. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display events in the UI
function displayEvents(events) {
    const container = document.getElementById('featuredEvents');
    if (!container) return;
    container.innerHTML = '';

    if (events.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No events found matching your criteria.
                </div>
            </div>
        `;
        return;
    }

    events.forEach(event => {
        const eventCard = createEventCard(event);
        container.appendChild(eventCard);
    });
}

// Create event card element
function createEventCard(event) {
    const col = document.createElement('div');
    col.className = 'col-lg-4 col-md-6 mb-4';

    const price = event.price === 0 ? 'Free' : `$${event.price.toFixed(2)}`;
    const availableTickets = event.availableTickets > 0 ? `${event.availableTickets} available` : 'Sold Out';
    const badgeClass = event.availableTickets > 0 ? 'bg-success' : 'bg-danger';
    const badgeText = event.availableTickets > 0 ? 'Available' : 'Sold Out';

    col.innerHTML = `
        <div class="event-card" onclick="viewEventDetails('${event._id}')">
            <div class="event-image-container">
                <img src="${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/400x200?text=No+Image'}" 
                     alt="${event.title}" class="event-img">
                <span class="event-badge">${event.category}</span>
            </div>
            <div class="event-details">
                <h5 class="event-title">${event.title}</h5>
                <p class="text-muted small mb-2">
                    <i class="fas fa-calendar-alt me-1"></i> ${new Date(event.date).toLocaleDateString()}
                </p>
                <p class="text-muted small mb-3">
                    <i class="fas fa-map-marker-alt me-1"></i> ${event.venue.city}
                </p>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="price-tag">${price}</span>
                    <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); bookEvent('${event._id}')"
                            ${event.availableTickets === 0 ? 'disabled' : ''}>
                        <i class="fas fa-ticket-alt me-1"></i>${event.availableTickets === 0 ? 'Sold Out' : 'Book Now'}
                    </button>
                </div>
            </div>
        </div>
    `;

    return col;
}

// Search events
function searchEvents() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;

    filteredEvents = allEvents.filter(event => {
        const matchesQuery = event.title.toLowerCase().includes(query) ||
                           event.description.toLowerCase().includes(query) ||
                           event.artist.toLowerCase().includes(query) ||
                           event.venue.name.toLowerCase().includes(query) ||
                           event.venue.city.toLowerCase().includes(query);

        const matchesCategory = !category || event.category === category;

        return matchesQuery && matchesCategory;
    });

    displayEvents(filteredEvents);
}

// Filter events by category
function filterEventsByCategory() {
    searchEvents();
}

// Filter by category from category cards
function filterByCategory(category) {
    document.getElementById('categoryFilter').value = category;
    searchEvents();
    scrollToEvents();
}

// Show all events
function showAllEvents() {
    document.getElementById('categoryFilter').value = '';
    document.getElementById('searchInput').value = '';
    displayEvents(allEvents);
    scrollToEvents();
}

// View event details
function viewEventDetails(eventId) {
    window.location.href = `event-details.html?id=${eventId}`;
}

// Book event
function bookEvent(eventId) {
    if (!currentUser) {
        showAuthModal('login');
        return;
    }

    // Redirect to booking page or show booking modal
    window.location.href = `event.html?id=${eventId}`;
}

// Scroll to events section
function scrollToEvents() {
    document.getElementById('events').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Show dashboard
function showDashboard() {
    window.location.href = 'dashboard.html';
}

// Show bookings
function showBookings() {
    window.location.href = 'dashboard.html#bookings';
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    updateUIForLoggedOutUser();
    showSuccess('Logged out successfully');
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showLoading(message = 'Loading...') {
    const loadingHTML = `
        <div class="loading-overlay" id="loadingOverlay">
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p class="mt-3 mb-0">${message}</p>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', loadingHTML);
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.remove();
    }
}

function showError(message) {
    const alertHTML = `
        <div class="alert alert-danger alert-dismissible fade show error-message" role="alert">
            <i class="fas fa-exclamation-triangle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    document.body.insertAdjacentHTML('afterbegin', alertHTML);

    // Auto remove after 5 seconds
    setTimeout(() => {
        const alert = document.querySelector('.error-message');
        if (alert) {
            alert.remove();
        }
    }, 5000);
}

function showSuccess(message) {
    const alertHTML = `
        <div class="alert alert-success alert-dismissible fade show success-message" role="alert">
            <i class="fas fa-check-circle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    document.body.insertAdjacentHTML('afterbegin', alertHTML);

    // Auto remove after 5 seconds
    setTimeout(() => {
        const alert = document.querySelector('.success-message');
        if (alert) {
            alert.remove();
        }
    }, 5000);
}

// Make functions globally available
window.scrollToEvents = scrollToEvents;
window.loadAllEvents = loadAllEvents;
window.filterByCategory = filterByCategory;
window.showAllEvents = showAllEvents;
window.viewEventDetails = viewEventDetails;
window.bookEvent = bookEvent;
window.showDashboard = showDashboard;
window.showBookings = showBookings;
window.logout = logout;