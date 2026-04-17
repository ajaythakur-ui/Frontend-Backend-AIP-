# Event Booking System

A full-featured event booking platform built with Node.js, Express, MongoDB, and modern frontend technologies. This system allows users to browse, book, and manage event tickets while providing administrators with comprehensive management tools.

## Features

### User Features
- **User Registration & Authentication**: Secure JWT-based authentication
- **Event Browsing**: Browse events by category, search, and filters
- **Event Details**: Comprehensive event information with images and venue details
- **Ticket Booking**: Easy booking process with quantity selection
- **Booking Management**: View and manage personal bookings
- **Profile Management**: Update personal information and preferences
- **Email Notifications**: Automated booking confirmations and reminders

### Admin Features
- **Dashboard Overview**: Comprehensive analytics and statistics
- **Event Management**: Create, edit, and manage events
- **User Management**: View and manage user accounts
- **Booking Oversight**: Monitor all bookings and transactions
- **Analytics**: Revenue tracking and booking analytics
- **Content Management**: Manage event categories and content

### Technical Features
- **RESTful API**: Well-structured API endpoints
- **Database Integration**: MongoDB with Mongoose ODM
- **Security**: Input validation, authentication, and authorization
- **Responsive Design**: Mobile-friendly Bootstrap interface
- **Real-time Updates**: Dynamic content loading
- **Error Handling**: Comprehensive error management
- **Email Service**: Automated email notifications

## Technology Stack

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **nodemailer**: Email service
- **helmet**: Security middleware
- **cors**: Cross-origin resource sharing

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Custom styling with Bootstrap
- **JavaScript (ES6+)**: Vanilla JavaScript with modern features
- **Bootstrap 5**: Responsive UI framework
- **Font Awesome**: Icons and visual elements

## Project Structure

```
event-booking-system/
├── backend/
│   ├── config/
│   │   ├── database.js          # Database configuration
│   │   └── email.js             # Email service configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── bookingController.js # Booking management
│   │   ├── eventController.js   # Event management
│   │   └── userController.js    # User management
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   └── validation.js        # Input validation middleware
│   ├── models/
│   │   ├── Booking.js           # Booking data model
│   │   ├── Event.js             # Event data model
│   │   └── User.js              # User data model
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── bookings.js          # Booking routes
│   │   ├── events.js            # Event routes
│   │   └── users.js             # User routes
│   ├── utils/
│   │   └── emailService.js      # Email utility functions
│   ├── scripts/
│   │   └── seed.js              # Database seeding script
│   ├── server.js                # Main application entry point
│   ├── package.json             # Dependencies and scripts
│   └── .env.example             # Environment variables template
├── frontend/
│   ├── index.html               # Main landing page
│   ├── event-details.html       # Event details page
│   ├── dashboard.html           # User dashboard
│   ├── admin.html               # Admin dashboard
│   ├── CSS/
│   │   └── style.css            # Custom styles
│   └── JS/
│       ├── main.js              # Main application logic
│       ├── auth.js              # Authentication handling
│       ├── events.js            # Event-related functionality
│       ├── dashboard.js         # User dashboard logic
│       └── admin.js             # Admin dashboard logic
└── README.md                    # Project documentation
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   - Copy `.env.example` to `.env`
   - Update the following variables:
     ```env
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/event-booking
     JWT_SECRET=your-super-secret-jwt-key-here
     EMAIL_HOST=smtp.gmail.com
     EMAIL_PORT=587
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASS=your-app-password
     FRONTEND_URL=http://localhost:3000
     ```

4. **Start MongoDB:**
   Make sure MongoDB is running on your system.

5. **Seed the database (optional):**
   ```bash
   npm run seed
   ```

6. **Start the backend server:**
   ```bash
   npm start
   ```
   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Serve the frontend:**
   Since this is a static frontend, you can serve it using any static file server. For development, you can use:
   - Python: `python -m http.server 3000`
   - Node.js: `npx serve . -p 3000`
   - PHP: `php -S localhost:3000`

3. **Access the application:**
   Open `http://localhost:3000` in your browser

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Events
- `GET /api/events` - Get all events (with filters)
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create event (admin only)
- `PUT /api/events/:id` - Update event (admin only)
- `DELETE /api/events/:id` - Delete event (admin only)

### Bookings
- `GET /api/bookings` - Get user bookings
- `POST /api/bookings` - Create booking
- `DELETE /api/bookings/:id` - Cancel booking

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Admin Endpoints
- `GET /api/admin/events` - Get all events (admin)
- `GET /api/admin/users` - Get all users (admin)
- `GET /api/admin/bookings` - Get all bookings (admin)
- `GET /api/admin/stats/*` - Get statistics (admin)
- `GET /api/admin/analytics` - Get analytics (admin)

## Database Models

### User Model
```javascript
{
  name: String,
  email: String,
  password: String,
  role: String (user/admin),
  isActive: Boolean,
  emailVerified: Boolean,
  phone: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Event Model
```javascript
{
  title: String,
  description: String,
  shortDescription: String,
  category: String,
  artist: String,
  venue: Object,
  date: Date,
  startTime: String,
  endTime: String,
  timezone: String,
  price: Number,
  totalTickets: Number,
  availableTickets: Number,
  images: Array,
  status: String (draft/published/cancelled),
  featured: Boolean,
  tags: Array,
  ageRestriction: String,
  organizer: Object,
  socialMedia: Object,
  seo: Object,
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### Booking Model
```javascript
{
  user: ObjectId,
  event: ObjectId,
  quantity: Number,
  totalAmount: Number,
  status: String (pending/confirmed/cancelled),
  bookingReference: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Usage

### For Users
1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Events**: Use the homepage to browse featured events or search by category
3. **View Details**: Click on any event to see detailed information
4. **Book Tickets**: Select quantity and complete booking
5. **Manage Bookings**: View and manage bookings in the dashboard

### For Admins
1. **Login**: Use admin credentials to access admin dashboard
2. **Manage Events**: Create, edit, and delete events
3. **Manage Users**: View and manage user accounts
4. **Monitor Bookings**: View all bookings and transaction details
5. **View Analytics**: Monitor platform performance and revenue

## Default Credentials

### Admin User
- Email: `admin@eventbooking.com`
- Password: `admin123`

### Sample User
- Email: `user@example.com`
- Password: `user123`

## Development

### Available Scripts
- `npm start` - Start the production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests

### Code Style
- Use ESLint for JavaScript linting
- Follow standard JavaScript naming conventions
- Use async/await for asynchronous operations
- Implement proper error handling

## Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://username:password@host:port/database
JWT_SECRET=your-production-jwt-secret
EMAIL_HOST=your-smtp-host
EMAIL_PORT=587
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-email-password
FRONTEND_URL=https://yourdomain.com
```

### Deployment Steps
1. Set up MongoDB database
2. Configure environment variables
3. Build and deploy backend
4. Deploy frontend files
5. Configure web server (nginx/apache)
6. Set up SSL certificate
7. Configure email service

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Future Enhancements

- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Real-time notifications with WebSockets
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Event waitlist functionality
- [ ] Social features (event sharing, reviews)
- [ ] Multi-language support
- [ ] API rate limiting
- [ ] File upload for event images
- [ ] Calendar integration
- [ ] Email templates customization