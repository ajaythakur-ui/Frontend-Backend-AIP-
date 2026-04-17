// Admin JavaScript for Event Booking System

// Global variables
let adminEvents = [];
let adminUsers = [];
let adminBookings = [];

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (!requireAuth() || currentUser.role !== 'admin') {
        showError('Access denied. Admin privileges required.');
        window.location.href = 'index.html';
        return;
    }

    initializeAdminDashboard();
});

function initializeAdminDashboard() {
    loadAdminDashboard();

    // Check URL hash for specific section
    const hash = window.location.hash.substring(1);
    if (hash) {
        showAdminSection(hash);
    } else {
        showAdminSection('overview');
    }

    // Setup navigation
    setupAdminNavigation();
}

function setupAdminNavigation() {
    const navLinks = document.querySelectorAll('.admin-nav .nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');

            // Show corresponding section
            const section = this.getAttribute('data-section');
            showAdminSection(section);
        });
    });
}

function showAdminSection(section) {
    // Update URL hash
    window.location.hash = section;

    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(s => {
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
            loadAdminOverview();
            break;
        case 'events':
            loadAdminEvents();
            break;
        case 'users':
            loadAdminUsers();
            break;
        case 'bookings':
            loadAdminBookings();
            break;
        case 'analytics':
            loadAdminAnalytics();
            break;
    }
}

// Load admin dashboard overview
async function loadAdminDashboard() {
    try {
        showLoading('Loading admin dashboard...');

        // Load stats
        await loadAdminStats();

        // Load recent activity
        await loadRecentActivity();

    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        showError('Failed to load admin dashboard. Please refresh the page.');
    } finally {
        hideLoading();
    }
}

// Load admin overview
async function loadAdminOverview() {
    await loadAdminStats();
    await loadRecentActivity();
}

// Load admin statistics
async function loadAdminStats() {
    try {
        const [eventsRes, usersRes, bookingsRes] = await Promise.all([
            fetch('/api/admin/stats/events', { headers: getAuthHeaders() }),
            fetch('/api/admin/stats/users', { headers: getAuthHeaders() }),
            fetch('/api/admin/stats/bookings', { headers: getAuthHeaders() })
        ]);

        const eventsData = await eventsRes.json();
        const usersData = await usersRes.json();
        const bookingsData = await bookingsRes.json();

        // Update stats cards
        document.getElementById('totalEvents').textContent = eventsData.total || 0;
        document.getElementById('totalUsers').textContent = usersData.total || 0;
        document.getElementById('totalBookings').textContent = bookingsData.total || 0;
        document.getElementById('totalRevenue').textContent = `$${(bookingsData.revenue || 0).toFixed(2)}`;

    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const response = await fetch('/api/admin/activity/recent', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load recent activity');
        }

        const data = await response.json();
        displayRecentActivity(data.activities);
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

// Display recent activity
function displayRecentActivity(activities) {
    const container = document.getElementById('recentActivity');
    if (!container) return;

    container.innerHTML = '';

    if (activities.length === 0) {
        container.innerHTML = '<p class="text-muted">No recent activity</p>';
        return;
    }

    activities.forEach(activity => {
        const activityItem = createActivityItem(activity);
        container.appendChild(activityItem);
    });
}

// Create activity item
function createActivityItem(activity) {
    const div = document.createElement('div');
    div.className = 'activity-item';

    const timestamp = new Date(activity.timestamp).toLocaleString();

    div.innerHTML = `
        <div class="d-flex align-items-start">
            <div class="activity-icon me-3">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="flex-grow-1">
                <p class="mb-1">${activity.description}</p>
                <small class="text-muted">${timestamp}</small>
            </div>
        </div>
    `;

    return div;
}

// Get activity icon
function getActivityIcon(type) {
    switch (type) {
        case 'booking': return 'ticket-alt';
        case 'user_registration': return 'user-plus';
        case 'event_created': return 'calendar-plus';
        case 'event_updated': return 'edit';
        default: return 'info-circle';
    }
}

// Load admin events
async function loadAdminEvents() {
    try {
        showLoading('Loading events...');

        const response = await fetch('/api/admin/events', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load events');
        }

        const data = await response.json();
        adminEvents = data.events;

        displayAdminEvents(adminEvents);
    } catch (error) {
        console.error('Error loading admin events:', error);
        showError('Failed to load events. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display admin events
function displayAdminEvents(events) {
    const container = document.getElementById('adminEventsTable');
    if (!container) return;

    const tbody = container.querySelector('tbody');
    tbody.innerHTML = '';

    if (events.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No events found</td></tr>';
        return;
    }

    events.forEach(event => {
        const row = createEventRow(event);
        tbody.appendChild(row);
    });
}

// Create event row
function createEventRow(event) {
    const tr = document.createElement('tr');

    const eventDate = new Date(event.date);
    const createdDate = new Date(event.createdAt);

    tr.innerHTML = `
        <td>${event.title}</td>
        <td>${event.category}</td>
        <td>${event.artist}</td>
        <td>${eventDate.toLocaleDateString()}</td>
        <td>
            <span class="badge bg-${event.status === 'published' ? 'success' : 'warning'}">
                ${event.status}
            </span>
        </td>
        <td>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-primary" onclick="viewEvent('${event._id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-outline-secondary" onclick="editEvent('${event._id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-outline-danger" onclick="deleteEvent('${event._id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </td>
    `;

    return tr;
}

// Load admin users
async function loadAdminUsers() {
    try {
        showLoading('Loading users...');

        const response = await fetch('/api/admin/users', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load users');
        }

        const data = await response.json();
        adminUsers = data.users;

        displayAdminUsers(adminUsers);
    } catch (error) {
        console.error('Error loading admin users:', error);
        showError('Failed to load users. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display admin users
function displayAdminUsers(users) {
    const container = document.getElementById('adminUsersTable');
    if (!container) return;

    const tbody = container.querySelector('tbody');
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No users found</td></tr>';
        return;
    }

    users.forEach(user => {
        const row = createUserRow(user);
        tbody.appendChild(row);
    });
}

// Create user row
function createUserRow(user) {
    const tr = document.createElement('tr');

    const createdDate = new Date(user.createdAt);

    tr.innerHTML = `
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>
            <span class="badge bg-${user.role === 'admin' ? 'danger' : 'primary'}">
                ${user.role}
            </span>
        </td>
        <td>
            <span class="badge bg-${user.isActive ? 'success' : 'danger'}">
                ${user.isActive ? 'Active' : 'Inactive'}
            </span>
        </td>
        <td>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-primary" onclick="viewUser('${user._id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-outline-secondary" onclick="editUser('${user._id}')">
                    <i class="fas fa-edit"></i>
                </button>
                ${user.role !== 'admin' ? `
                    <button class="btn btn-outline-danger" onclick="deleteUser('${user._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </div>
        </td>
    `;

    return tr;
}

// Load admin bookings
async function loadAdminBookings() {
    try {
        showLoading('Loading bookings...');

        const response = await fetch('/api/admin/bookings', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }

        const data = await response.json();
        adminBookings = data.bookings;

        displayAdminBookings(adminBookings);
    } catch (error) {
        console.error('Error loading admin bookings:', error);
        showError('Failed to load bookings. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display admin bookings
function displayAdminBookings(bookings) {
    const container = document.getElementById('adminBookingsTable');
    if (!container) return;

    const tbody = container.querySelector('tbody');
    tbody.innerHTML = '';

    if (bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No bookings found</td></tr>';
        return;
    }

    bookings.forEach(booking => {
        const row = createBookingRow(booking);
        tbody.appendChild(row);
    });
}

// Create booking row
function createBookingRow(booking) {
    const tr = document.createElement('tr');

    const event = booking.event;
    const user = booking.user;
    const bookingDate = new Date(booking.createdAt);

    tr.innerHTML = `
        <td>${event.title}</td>
        <td>${user.name} (${user.email})</td>
        <td>${booking.quantity}</td>
        <td>$${booking.totalAmount.toFixed(2)}</td>
        <td>
            <span class="badge bg-${getStatusColor(booking.status)}">
                ${booking.status}
            </span>
        </td>
        <td>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-primary" onclick="viewBooking('${booking._id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-outline-secondary" onclick="editBooking('${booking._id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </div>
        </td>
    `;

    return tr;
}

// Load admin analytics
async function loadAdminAnalytics() {
    try {
        showLoading('Loading analytics...');

        const response = await fetch('/api/admin/analytics', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load analytics');
        }

        const data = await response.json();
        displayAnalytics(data);
    } catch (error) {
        console.error('Error loading analytics:', error);
        showError('Failed to load analytics. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display analytics
function displayAnalytics(data) {
    // Update analytics cards
    document.getElementById('monthlyRevenue').textContent = `$${data.monthlyRevenue.toFixed(2)}`;
    document.getElementById('monthlyBookings').textContent = data.monthlyBookings;
    document.getElementById('avgBookingValue').textContent = `$${data.avgBookingValue.toFixed(2)}`;
    document.getElementById('popularCategory').textContent = data.popularCategory;

    // You could add charts here using Chart.js or similar
    // For now, we'll just display the data
}

// Event management functions
function viewEvent(eventId) {
    window.open(`event-details.html?id=${eventId}`, '_blank');
}

function editEvent(eventId) {
    // Redirect to event edit page or open modal
    alert('Edit event functionality would be implemented here');
}

async function deleteEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
        return;
    }

    try {
        showLoading('Deleting event...');

        const response = await fetch(`/api/admin/events/${eventId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to delete event');
        }

        showSuccess('Event deleted successfully');
        loadAdminEvents(); // Reload events
    } catch (error) {
        console.error('Error deleting event:', error);
        showError('Failed to delete event. Please try again later.');
    } finally {
        hideLoading();
    }
}

// User management functions
function viewUser(userId) {
    // Show user details modal
    alert('View user functionality would be implemented here');
}

function editUser(userId) {
    // Show user edit modal
    alert('Edit user functionality would be implemented here');
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        return;
    }

    try {
        showLoading('Deleting user...');

        const response = await fetch(`/api/admin/users/${userId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to delete user');
        }

        showSuccess('User deleted successfully');
        loadAdminUsers(); // Reload users
    } catch (error) {
        console.error('Error deleting user:', error);
        showError('Failed to delete user. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Booking management functions
function viewBooking(bookingId) {
    // Show booking details modal
    alert('View booking functionality would be implemented here');
}

function editBooking(bookingId) {
    // Show booking edit modal
    alert('Edit booking functionality would be implemented here');
}

// Make functions globally available
window.showAdminSection = showAdminSection;
window.viewEvent = viewEvent;
window.editEvent = editEvent;
window.deleteEvent = deleteEvent;
window.viewUser = viewUser;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.viewBooking = viewBooking;
window.editBooking = editBooking;