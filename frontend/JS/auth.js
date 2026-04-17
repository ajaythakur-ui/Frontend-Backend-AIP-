// Authentication JavaScript for Event Booking System

// Global variables
let authModal = null;

// Initialize auth modal
document.addEventListener('DOMContentLoaded', function() {
    authModal = new bootstrap.Modal(document.getElementById('authModal'));
});

// Show authentication modal
function showAuthModal(type) {
    document.getElementById('authModalTitle').textContent = type === 'login' ? 'Login' : 'Register';
    document.getElementById('loginFormDiv').style.display = type === 'login' ? 'block' : 'none';
    document.getElementById('registerFormDiv').style.display = type === 'register' ? 'block' : 'none';

    // Reset forms
    document.getElementById('loginFormData').reset();
    document.getElementById('registerFormData').reset();

    // Clear any previous error messages
    clearAuthErrors();

    authModal.show();
}

// Toggle between login and register forms
function toggleAuthForm(type) {
    showAuthModal(type);
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    // Clear previous errors
    clearAuthErrors();

    // Basic validation
    if (!email || !password) {
        showAuthError('Please fill in all fields');
        return;
    }

    try {
        showAuthLoading(true);

        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Login successful
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;

            authModal.hide();
            updateUIForLoggedInUser();
            showSuccess('Login successful! Welcome back.');

            // Redirect to dashboard if on login page
            if (window.location.pathname.includes('dashboard')) {
                loadDashboard();
            }
        } else {
            // Login failed
            showAuthError(data.message || 'Login failed. Please check your credentials.');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAuthError('Network error. Please try again later.');
    } finally {
        showAuthLoading(false);
    }
}

// Handle register form submission
async function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    // Clear previous errors
    clearAuthErrors();

    // Basic validation
    if (!name || !email || !password || !confirmPassword) {
        showAuthError('Please fill in all fields');
        return;
    }

    if (password !== confirmPassword) {
        showAuthError('Passwords do not match');
        return;
    }

    if (password.length < 6) {
        showAuthError('Password must be at least 6 characters long');
        return;
    }

    try {
        showAuthLoading(true);

        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Registration successful
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;

            authModal.hide();
            updateUIForLoggedInUser();
            showSuccess('Registration successful! Welcome to EventBooking.');

            // Redirect to dashboard if on register page
            if (window.location.pathname.includes('dashboard')) {
                loadDashboard();
            }
        } else {
            // Registration failed
            showAuthError(data.message || 'Registration failed. Please try again.');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAuthError('Network error. Please try again later.');
    } finally {
        showAuthLoading(false);
    }
}

// Show authentication error
function showAuthError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger mt-3';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle me-2"></i>${message}`;

    const modalBody = document.querySelector('#authModal .modal-body');
    modalBody.insertBefore(errorDiv, modalBody.firstChild);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

// Clear authentication errors
function clearAuthErrors() {
    const errors = document.querySelectorAll('#authModal .alert-danger');
    errors.forEach(error => error.remove());
}

// Show/hide loading state in auth modal
function showAuthLoading(show) {
    const submitButtons = document.querySelectorAll('#authModal button[type="submit"]');

    submitButtons.forEach(button => {
        if (show) {
            button.dataset.originalText = button.innerHTML;
            button.disabled = true;
            button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing...';
        } else {
            button.disabled = false;
            button.innerHTML = button.dataset.originalText || (button.form.id === 'loginFormData' ? 'Login' : 'Register');
        }
    });
}

// Check if user is authenticated for protected routes
function requireAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        showAuthModal('login');
        return false;
    }

    currentUser = JSON.parse(user);
    return true;
}

// Get authorization headers for API requests
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Logout function (also available globally)
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    updateUIForLoggedOutUser();
    showSuccess('Logged out successfully');

    // Redirect to home page
    if (!window.location.pathname.includes('index')) {
        window.location.href = 'index.html';
    }
}

// Make functions globally available
window.showAuthModal = showAuthModal;
window.toggleAuthForm = toggleAuthForm;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.requireAuth = requireAuth;
window.getAuthHeaders = getAuthHeaders;
window.logout = logout;