// Dashboard JavaScript for Event Booking System

// Global variables
let dashboardEvents = [];
let dashboardBookings = [];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (!requireAuth()) return;

    initializeDashboard();
});

function initializeDashboard() {
    loadDashboard();

    // Check URL hash for specific section
    const hash = window.location.hash.substring(1);
    if (hash === 'bookings') {
        showBookingsSection();
    } else {
        showOverviewSection();
    }

    // Setup navigation
    setupDashboardNavigation();
}

function setupDashboardNavigation() {
    const navLinks = document.querySelectorAll('.dashboard-nav .nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');

            // Show corresponding section
            const section = this.getAttribute('data-section');
            showDashboardSection(section);
        });
    });
}

function showDashboardSection(section) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(s => {
        s.style.display = 'none';
    });

    // Show selected section
    const selectedSection = document.getElementById(section + 'Section');
    if (selectedSection) {
        selectedSection.style.display = 'block';
    }

    // Load data for section
    switch (section) {
        case 'overview':
            loadOverviewData();
            break;
        case 'bookings':
            loadBookingsData();
            break;
        case 'profile':
            loadProfileData();
            break;
    }
}

function showOverviewSection() {
    showDashboardSection('overview');
}

function showBookingsSection() {
    showDashboardSection('bookings');
}

function showProfileSection() {
    showDashboardSection('profile');
}

// Load dashboard overview
async function loadDashboard() {
    try {
        showLoading('Loading dashboard...');

        // Load user profile
        await loadUserProfile();

        // Load recent bookings
        await loadRecentBookings();

        // Load upcoming events
        await loadUpcomingEvents();

        // Update stats
        updateDashboardStats();

    } catch (error) {
        console.error('Error loading dashboard:', error);
        showError('Failed to load dashboard. Please refresh the page.');
    } finally {
        hideLoading();
    }
}

// Load user profile
async function loadUserProfile() {
    // Profile is already loaded from localStorage
    displayUserProfile(currentUser);
}

// Display user profile
function displayUserProfile(user) {
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userRole').textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    document.getElementById('memberSince').textContent = new Date(user.createdAt).toLocaleDateString();
}

// Load overview data
async function loadOverviewData() {
    await loadRecentBookings();
    await loadUpcomingEvents();
    updateDashboardStats();
}

// Load recent bookings
async function loadRecentBookings() {
    try {
        const response = await fetch('/api/bookings?limit=5', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }

        const data = await response.json();
        dashboardBookings = data.bookings;

        displayRecentBookings(dashboardBookings);
    } catch (error) {
        console.error('Error loading recent bookings:', error);
    }
}

// Display recent bookings
function displayRecentBookings(bookings) {
    const container = document.getElementById('recentBookings');
    if (!container) return;

    container.innerHTML = '';

    if (bookings.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-ticket-alt fa-2x text-muted mb-2"></i>
                <p class="text-muted">No bookings yet</p>
                <a href="index.html" class="btn btn-sm btn-primary">Browse Events</a>
            </div>
        `;
        return;
    }

    bookings.forEach(booking => {
        const bookingItem = createRecentBookingItem(booking);
        container.appendChild(bookingItem);
    });
}

// Create recent booking item
function createRecentBookingItem(booking) {
    const div = document.createElement('div');
    div.className = 'recent-booking-item';

    const event = booking.event;
    const eventDate = new Date(event.date);

    div.innerHTML = `
        <div class="d-flex align-items-center">
            <img src="${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/60x40?text=No+Image'}"
                 alt="${event.title}" class="me-3 rounded" style="width: 60px; height: 40px; object-fit: cover;">
            <div class="flex-grow-1">
                <h6 class="mb-1">${event.title}</h6>
                <small class="text-muted">
                    ${eventDate.toLocaleDateString()} • ${booking.quantity} ticket${booking.quantity > 1 ? 's' : ''}
                </small>
            </div>
            <div class="text-end">
                <div class="fw-bold">$${booking.totalAmount.toFixed(2)}</div>
                <small class="badge bg-${getStatusColor(booking.status)}">${booking.status}</small>
            </div>
        </div>
    `;

    return div;
}

// Load upcoming events
async function loadUpcomingEvents() {
    try {
        const response = await fetch('/api/events?upcoming=true&limit=5');

        if (!response.ok) {
            throw new Error('Failed to load upcoming events');
        }

        const data = await response.json();
        dashboardEvents = data.events;

        displayUpcomingEvents(dashboardEvents);
    } catch (error) {
        console.error('Error loading upcoming events:', error);
    }
}

// Display upcoming events
function displayUpcomingEvents(events) {
    const container = document.getElementById('upcomingEvents');
    if (!container) return;

    container.innerHTML = '';

    if (events.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-calendar fa-2x text-muted mb-2"></i>
                <p class="text-muted">No upcoming events</p>
            </div>
        `;
        return;
    }

    events.forEach(event => {
        const eventItem = createUpcomingEventItem(event);
        container.appendChild(eventItem);
    });
}

// Create upcoming event item
function createUpcomingEventItem(event) {
    const div = document.createElement('div');
    div.className = 'upcoming-event-item';

    const eventDate = new Date(event.date);
    const price = event.price === 0 ? 'Free' : `$${event.price.toFixed(2)}`;

    div.innerHTML = `
        <div class="d-flex align-items-center">
            <img src="${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/60x40?text=No+Image'}"
                 alt="${event.title}" class="me-3 rounded" style="width: 60px; height: 40px; object-fit: cover;">
            <div class="flex-grow-1">
                <h6 class="mb-1">${event.title}</h6>
                <small class="text-muted">
                    ${eventDate.toLocaleDateString()} • ${event.venue.city}
                </small>
            </div>
            <div class="text-end">
                <div class="fw-bold">${price}</div>
                <small class="text-muted">${event.availableTickets} left</small>
            </div>
        </div>
    `;

    return div;
}

// Update dashboard stats
function updateDashboardStats() {
    const totalBookings = dashboardBookings.length;
    const upcomingEvents = dashboardEvents.length;
    const totalSpent = dashboardBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);

    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('upcomingEvents').textContent = upcomingEvents;
    document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
}

// Load bookings data
async function loadBookingsData() {
    try {
        showLoading('Loading your bookings...');

        const response = await fetch('/api/bookings', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }

        const data = await response.json();
        dashboardBookings = data.bookings;

        displayAllBookings(dashboardBookings);
    } catch (error) {
        console.error('Error loading bookings:', error);
        showError('Failed to load your bookings. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display all bookings
function displayAllBookings(bookings) {
    const container = document.getElementById('allBookings');
    if (!container) return;

    container.innerHTML = '';

    if (bookings.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-ticket-alt fa-3x text-muted mb-3"></i>
                <h4>No bookings yet</h4>
                <p class="text-muted">You haven't booked any events yet. Start exploring!</p>
                <a href="index.html" class="btn btn-primary">Browse Events</a>
            </div>
        `;
        return;
    }

    bookings.forEach(booking => {
        const bookingCard = createBookingCard(booking);
        container.appendChild(bookingCard);
    });
}

// Create booking card for full view
function createBookingCard(booking) {
    const div = document.createElement('div');
    div.className = 'col-lg-6 mb-4';

    const event = booking.event;
    const eventDate = new Date(event.date);
    const bookingDate = new Date(booking.createdAt);

    div.innerHTML = `
        <div class="card h-100">
            <div class="card-body">
                <div class="row">
                    <div class="col-md-4">
                        <img src="${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/200x150?text=No+Image'}"
                             alt="${event.title}" class="img-fluid rounded">
                    </div>
                    <div class="col-md-8">
                        <h5 class="card-title">${event.title}</h5>
                        <p class="card-text text-muted mb-2">${event.shortDescription}</p>
                        <div class="booking-details mb-3">
                            <p class="mb-1">
                                <i class="fas fa-calendar me-2"></i>
                                ${eventDate.toLocaleDateString()}
                            </p>
                            <p class="mb-1">
                                <i class="fas fa-map-marker-alt me-2"></i>
                                ${event.venue.name}, ${event.venue.city}
                            </p>
                            <p class="mb-1">
                                <i class="fas fa-ticket-alt me-2"></i>
                                ${booking.quantity} ticket${booking.quantity > 1 ? 's' : ''}
                            </p>
                            <p class="mb-1">
                                <i class="fas fa-credit-card me-2"></i>
                                Total: $${booking.totalAmount.toFixed(2)}
                            </p>
                            <p class="mb-2">
                                <i class="fas fa-clock me-2"></i>
                                Booked on ${bookingDate.toLocaleDateString()}
                            </p>
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="badge bg-${getStatusColor(booking.status)}">${booking.status}</span>
                            ${booking.status === 'confirmed' ? `
                                <button class="btn btn-sm btn-outline-danger" onclick="cancelBooking('${booking._id}')">
                                    <i class="fas fa-times me-1"></i>Cancel
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    return div;
}

// Cancel booking
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
        return;
    }

    try {
        showLoading('Cancelling booking...');

        const response = await fetch(`/api/bookings/${bookingId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to cancel booking');
        }

        showSuccess('Booking cancelled successfully');
        loadBookingsData(); // Reload bookings
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showError('Failed to cancel booking. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Load profile data
function loadProfileData() {
    displayProfileForm(currentUser);
}

// Display profile form
function displayProfileForm(user) {
    const form = document.getElementById('profileForm');
    if (!form) return;

    form.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <div class="mb-3">
                    <label for="profileName" class="form-label">Full Name</label>
                    <input type="text" class="form-control" id="profileName" value="${user.name}" required>
                </div>
                <div class="mb-3">
                    <label for="profileEmail" class="form-label">Email Address</label>
                    <input type="email" class="form-control" id="profileEmail" value="${user.email}" required>
                </div>
            </div>
            <div class="col-md-6">
                <div class="mb-3">
                    <label for="profilePhone" class="form-label">Phone Number</label>
                    <input type="tel" class="form-control" id="profilePhone" value="${user.phone || ''}">
                </div>
                <div class="mb-3">
                    <label for="profileRole" class="form-label">Role</label>
                    <input type="text" class="form-control" id="profileRole" value="${user.role.charAt(0).toUpperCase() + user.role.slice(1)}" readonly>
                </div>
            </div>
        </div>
        <div class="d-flex gap-2">
            <button type="submit" class="btn btn-primary" onclick="updateProfile()">
                <i class="fas fa-save me-2"></i>Update Profile
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="changePassword()">
                <i class="fas fa-key me-2"></i>Change Password
            </button>
        </div>
    `;
}

// Update profile
async function updateProfile() {
    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const phone = document.getElementById('profilePhone').value;

    if (!name || !email) {
        showError('Name and email are required');
        return;
    }

    try {
        showLoading('Updating profile...');

        const response = await fetch('/api/users/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify({ name, email, phone })
        });

        if (!response.ok) {
            throw new Error('Failed to update profile');
        }

        const data = await response.json();

        // Update local storage and current user
        localStorage.setItem('user', JSON.stringify(data.user));
        currentUser = data.user;

        showSuccess('Profile updated successfully');
        displayUserProfile(currentUser);
    } catch (error) {
        console.error('Error updating profile:', error);
        showError('Failed to update profile. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Change password
function changePassword() {
    // Create password change modal/form
    const passwordForm = `
        <div class="mb-3">
            <label for="currentPassword" class="form-label">Current Password</label>
            <input type="password" class="form-control" id="currentPassword" required>
        </div>
        <div class="mb-3">
            <label for="newPassword" class="form-label">New Password</label>
            <input type="password" class="form-control" id="newPassword" required>
        </div>
        <div class="mb-3">
            <label for="confirmNewPassword" class="form-label">Confirm New Password</label>
            <input type="password" class="form-control" id="confirmNewPassword" required>
        </div>
    `;

    // You could show this in a modal or replace the profile form temporarily
    // For simplicity, we'll just show an alert for now
    alert('Password change functionality would be implemented here with a modal form.');
}

// Make functions globally available
window.showOverviewSection = showOverviewSection;
window.showBookingsSection = showBookingsSection;
window.showProfileSection = showProfileSection;
window.cancelBooking = cancelBooking;
window.updateProfile = updateProfile;
window.changePassword = changePassword;