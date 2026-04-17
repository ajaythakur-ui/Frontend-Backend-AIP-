// Events JavaScript for Event Booking System

// Global variables
// Note: allEvents and filteredEvents are shared with main.js to avoid re-declaration errors
let currentEvent = null;
let userBookings = [];
let currentView = 'grid'; // Default view

// Load event details for event details page
async function loadEventDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    if (!eventId) {
        showError('Event ID not provided');
        return;
    }

    try {
        showLoading('Loading event details...');
        const response = await fetch(`/api/events/${eventId}`);

        if (!response.ok) {
            throw new Error('Failed to load event details');
        }

        const data = await response.json();
        currentEvent = data.event;

        displayEventDetails(currentEvent);
    } catch (error) {
        console.error('Error loading event details:', error);
        showError('Failed to load event details. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display event details with premium layout
function displayEventDetails(event) {
    document.title = `${event.title} - EventBooking`;

    const mainContainer = document.getElementById('eventContent');
    if (!mainContainer) return;

    const price = event.price === 0 ? 'Free' : `$${event.price.toFixed(2)}`;
    const eventDate = new Date(event.date);
    const formattedDate = eventDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Main Content with Hero and Details
    mainContainer.innerHTML = `
        <!-- Hero Section -->
        <div class="event-details-hero" style="background-image: url('${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/1200x600'}')">
            <div class="container event-hero-content">
                <div class="row">
                    <div class="col-lg-8">
                        <span class="badge bg-primary px-3 py-2 mb-3">${event.category}</span>
                        <h1 class="display-3 fw-bold mb-3">${event.title}</h1>
                        <div class="d-flex flex-wrap gap-4 text-white-50">
                            <span><i class="fas fa-calendar-alt me-2 text-white"></i>${formattedDate}</span>
                            <span><i class="fas fa-map-marker-alt me-2 text-white"></i>${event.venue.name}, ${event.venue.city}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Details Grid -->
        <div class="container py-5">
            <div class="row g-5">
                <div class="col-lg-8">
                    <div class="info-card">
                        <h3 class="fw-bold mb-4">About the Event</h3>
                        <p class="lead text-muted mb-4">${event.shortDescription || ''}</p>
                        <div class="event-full-description">
                            ${event.description}
                        </div>
                    </div>

                    <div class="info-card">
                        <h4 class="fw-bold mb-4">Location & Logistics</h4>
                        <div class="row g-4">
                            <div class="col-md-6">
                                <h6 class="text-uppercase small fw-bold text-muted mb-2">Venue</h6>
                                <p class="mb-0 fw-bold">${event.venue.name}</p>
                                <p class="text-muted">${event.venue.address}, ${event.venue.city}</p>
                            </div>
                            <div class="col-md-6">
                                <h6 class="text-uppercase small fw-bold text-muted mb-2">Schedule</h6>
                                <p class="mb-0 fw-bold">${event.startTime} - ${event.endTime}</p>
                                <p class="small text-muted">Doors open 30 mins before</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="card border-0 shadow-lg rounded-4 overflow-hidden sticky-top" style="top: 100px;">
                        <div class="card-body p-4 text-center">
                            <p class="text-muted small mb-1">TICKETS START AT</p>
                            <h2 class="display-5 fw-bold text-primary mb-4">${price}</h2>
                            <hr class="my-4 opacity-10">
                            
                            ${event.availableTickets > 0 ? `
                                <div class="mb-4">
                                    <label class="form-label small fw-bold text-muted d-block mb-2">QUANTITY</label>
                                    <div class="d-flex align-items-center justify-content-center gap-3">
                                        <button class="btn btn-outline-secondary btn-sm rounded-circle" onclick="updateQty(-1)" style="width:32px; height:32px;">-</button>
                                        <span id="ticketQtyDisplay" class="fs-4 fw-bold" style="min-width:40px;">1</span>
                                        <button class="btn btn-outline-secondary btn-sm rounded-circle" onclick="updateQty(1)" style="width:32px; height:32px;">+</button>
                                    </div>
                                    <input type="hidden" id="ticketQuantity" value="1">
                                </div>
                                <button class="btn btn-primary btn-lg w-100 py-3 mb-3 fw-bold" onclick="proceedToBooking()">
                                    Reserve Spot Now
                                </button>
                                <p class="small text-success mb-0">
                                    <i class="fas fa-check-circle me-1"></i> ${event.availableTickets} tickets remaining
                                </p>
                            ` : `
                                <div class="alert alert-danger rounded-3 mb-0">
                                    <i class="fas fa-info-circle me-1"></i> This event is currently Sold Out
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Global toggle for quantity
window.updateQty = (val) => {
    const input = document.getElementById('ticketQuantity');
    const display = document.getElementById('ticketQtyDisplay');
    if (!input || !display) return;
    
    let newQty = parseInt(input.value) + val;
    if (newQty < 1) newQty = 1;
    if (newQty > 10) newQty = 10;
    
    input.value = newQty;
    display.innerText = newQty;
};

// Change main image in gallery
function changeMainImage(imageSrc) {
    const mainImage = document.querySelector('.main-image img');
    if (mainImage) {
        mainImage.src = imageSrc;
    }
}

// Proceed to booking
function proceedToBooking() {
    if (!requireAuth()) return;

    const quantity = document.getElementById('ticketQuantity').value;
    const eventId = currentEvent._id;

    // Store booking info in session storage
    sessionStorage.setItem('bookingEvent', JSON.stringify(currentEvent));
    sessionStorage.setItem('bookingQuantity', quantity);

    // Redirect to booking page
    window.location.href = `event.html?id=${eventId}&booking=true`;
}

// Notify when available
function notifyWhenAvailable() {
    if (!requireAuth()) return;

    showSuccess('You will be notified when tickets become available for this event.');
}

// Load events for events page
async function loadEventsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const search = urlParams.get('search');

    try {
        showLoading('Loading events...');

        let url = '/api/events';
        const params = new URLSearchParams();

        if (category) params.append('category', category);
        if (search) params.append('search', search);

        if (params.toString()) {
            url += '?' + params.toString();
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to load events');
        }

        const data = await response.json();
        allEvents = data.events;
        filteredEvents = allEvents;

        renderEvents();

        // Update page title and breadcrumbs
        if (category) {
            document.title = `${category} Events - EventBooking`;
            updateBreadcrumbs([{text: 'Home', href: 'index.html'}, {text: category + ' Events'}]);
        } else if (search) {
            document.title = `Search Results: ${search} - EventBooking`;
            updateBreadcrumbs([{text: 'Home', href: 'index.html'}, {text: `Search: ${search}`}]);
        }

    } catch (error) {
        console.error('Error loading events:', error);
        showError('Failed to load events. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Render events based on current view
function renderEvents() {
    if (currentView === 'grid') {
        displayEventsGrid(filteredEvents);
    } else {
        displayEventsList(filteredEvents);
    }
}

// Display events in grid layout
function displayEventsGrid(events) {
    const container = document.getElementById('eventsGrid');
    if (!container) return;

    container.innerHTML = '';

    if (events.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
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

// Display events in list layout
function displayEventsList(events) {
    const container = document.getElementById('eventsGrid');
    if (!container) return;

    container.innerHTML = '';

    if (events.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No events found matching your criteria.
                </div>
            </div>
        `;
        return;
    }

    const listContainer = document.createElement('div');
    listContainer.className = 'col-12';

    events.forEach(event => {
        const price = event.price === 0 ? 'Free' : `$${event.price.toFixed(2)}`;
        const item = document.createElement('div');
        item.className = 'card border-0 shadow-sm rounded-4 overflow-hidden mb-3';
        item.style.cursor = 'pointer';
        item.onclick = () => viewEventDetails(event._id);
        
        item.innerHTML = `
            <div class="row g-0">
                <div class="col-md-3">
                    <img src="${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/300x200'}" 
                         style="width:100%; height:180px; object-fit:cover;">
                </div>
                <div class="col-md-6 p-4">
                    <span class="badge bg-light text-primary border mb-2">${event.category}</span>
                    <h4 class="fw-bold mb-1">${event.title}</h4>
                    <p class="text-muted small mb-3">${event.shortDescription || ''}</p>
                    <div class="d-flex gap-4 small text-muted">
                        <span><i class="fas fa-calendar-alt me-1"></i> ${new Date(event.date).toLocaleDateString()}</span>
                        <span><i class="fas fa-map-marker-alt me-1"></i> ${event.venue.city}</span>
                    </div>
                </div>
                <div class="col-md-3 p-4 d-flex flex-column justify-content-center align-items-center bg-light border-start">
                    <h3 class="fw-bold text-primary mb-3">${price}</h3>
                    <button class="btn btn-primary px-4" onclick="event.stopPropagation(); bookEvent('${event._id}')" 
                            ${event.availableTickets === 0 ? 'disabled' : ''}>
                        ${event.availableTickets === 0 ? 'Sold Out' : 'Book Now'}
                    </button>
                    <small class="text-muted mt-2">${event.availableTickets} tickets left</small>
                </div>
            </div>
        `;
        listContainer.appendChild(item);
    });
    
    container.appendChild(listContainer);
}

// Toggle view mode
function setView(view) {
    currentView = view;
    renderEvents();
}

// Update breadcrumbs
function updateBreadcrumbs(breadcrumbs) {
    const breadcrumbContainer = document.querySelector('.breadcrumb');
    if (!breadcrumbContainer) return;

    breadcrumbContainer.innerHTML = '';

    breadcrumbs.forEach((crumb, index) => {
        const li = document.createElement('li');
        li.className = 'breadcrumb-item';

        if (index === breadcrumbs.length - 1) {
            li.classList.add('active');
            li.textContent = crumb.text;
        } else {
            const a = document.createElement('a');
            a.href = crumb.href;
            a.textContent = crumb.text;
            li.appendChild(a);
        }

        breadcrumbContainer.appendChild(li);
    });
}

// Load user bookings
async function loadUserBookings() {
    if (!requireAuth()) return;

    try {
        showLoading('Loading your bookings...');

        const response = await fetch('/api/bookings', {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }

        const data = await response.json();
        userBookings = data.bookings;

        displayUserBookings(userBookings);
    } catch (error) {
        console.error('Error loading bookings:', error);
        showError('Failed to load your bookings. Please try again later.');
    } finally {
        hideLoading();
    }
}

// Display user bookings
function displayUserBookings(bookings) {
    const container = document.getElementById('bookingsContainer');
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

// Create booking card
function createBookingCard(booking) {
    const div = document.createElement('div');
    div.className = 'col-lg-6 mb-4';

    const event = booking.event;
    const eventDate = new Date(event.date);
    const bookingDate = new Date(booking.createdAt);

    div.innerHTML = `
        <div class="card booking-card">
            <div class="card-body">
                <div class="row">
                    <div class="col-md-4">
                        <img src="${(event.images && event.images[0] && event.images[0].url) || 'https://via.placeholder.com/200x150?text=No+Image'}"
                             alt="${event.title}" class="img-fluid rounded">
                    </div>
                    <div class="col-md-8">
                        <h5 class="card-title">${event.title}</h5>
                        <p class="card-text text-muted mb-2">${event.shortDescription}</p>
                        <div class="booking-details">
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
                        <div class="booking-status">
                            <span class="badge bg-${getStatusColor(booking.status)}">${booking.status}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    return div;
}

// Get status color for booking
function getStatusColor(status) {
    switch (status.toLowerCase()) {
        case 'confirmed': return 'success';
        case 'pending': return 'warning';
        case 'cancelled': return 'danger';
        default: return 'secondary';
    }
}

// Make functions globally available
window.loadEventDetails = loadEventDetails;
window.changeMainImage = changeMainImage;
window.proceedToBooking = proceedToBooking;
window.notifyWhenAvailable = notifyWhenAvailable;
window.loadEventsPage = loadEventsPage;
window.loadUserBookings = loadUserBookings;
window.setView = setView;
window.renderEvents = renderEvents;