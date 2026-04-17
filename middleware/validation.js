const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// User validation rules
const userValidation = {
  register: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Name can only contain letters and spaces'),

    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),

    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),

    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),

    body('dateOfBirth')
      .optional()
      .isISO8601()
      .withMessage('Please provide a valid date of birth')
      .custom((value) => {
        const birthDate = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        if (age < 13) {
          throw new Error('You must be at least 13 years old');
        }
        return true;
      })
  ],

  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),

    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  updateProfile: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),

    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),

    body('dateOfBirth')
      .optional()
      .isISO8601()
      .withMessage('Please provide a valid date of birth')
  ],

  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),

    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number')
  ]
};

// Event validation rules
const eventValidation = {
  create: [
    body('title')
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Title must be between 3 and 100 characters'),

    body('description')
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),

    body('category')
      .isIn(['Concert', 'Festival', 'Sports', 'Theater', 'Comedy', 'Workshop', 'Conference', 'Other'])
      .withMessage('Please select a valid category'),

    body('artist')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Artist name is required and must be less than 100 characters'),

    body('venue.name')
      .trim()
      .notEmpty()
      .withMessage('Venue name is required'),

    body('venue.address')
      .trim()
      .notEmpty()
      .withMessage('Venue address is required'),

    body('venue.city')
      .trim()
      .notEmpty()
      .withMessage('Venue city is required'),

    body('venue.state')
      .trim()
      .notEmpty()
      .withMessage('Venue state is required'),

    body('date')
      .isISO8601()
      .withMessage('Please provide a valid date')
      .custom((value) => {
        if (new Date(value) < new Date()) {
          throw new Error('Event date cannot be in the past');
        }
        return true;
      }),

    body('startTime')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Please provide a valid start time (HH:MM format)'),

    body('endTime')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Please provide a valid end time (HH:MM format)')
      .custom((value, { req }) => {
        const startTime = req.body.startTime;
        if (startTime && value <= startTime) {
          throw new Error('End time must be after start time');
        }
        return true;
      }),

    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),

    body('totalTickets')
      .isInt({ min: 1, max: 100000 })
      .withMessage('Total tickets must be between 1 and 100,000'),

    body('availableTickets')
      .isInt({ min: 0 })
      .withMessage('Available tickets must be a non-negative number')
      .custom((value, { req }) => {
        if (value > req.body.totalTickets) {
          throw new Error('Available tickets cannot exceed total tickets');
        }
        return true;
      }),

    body('ageRestriction')
      .optional()
      .isIn(['All Ages', '18+', '21+', 'Family Friendly'])
      .withMessage('Please select a valid age restriction')
  ],

  update: [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Title must be between 3 and 100 characters'),

    body('description')
      .optional()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),

    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),

    body('availableTickets')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Available tickets must be a non-negative number')
  ]
};

// Booking validation rules
const bookingValidation = {
  create: [
    body('eventId')
      .isMongoId()
      .withMessage('Please provide a valid event ID'),

    body('tickets')
      .isArray({ min: 1 })
      .withMessage('At least one ticket type is required'),

    body('tickets.*.type')
      .optional()
      .isIn(['General', 'VIP', 'Premium', 'Student', 'Senior'])
      .withMessage('Invalid ticket type'),

    body('tickets.*.quantity')
      .isInt({ min: 1, max: 10 })
      .withMessage('Quantity must be between 1 and 10 per ticket type'),

    body('paymentMethod')
      .isIn(['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash'])
      .withMessage('Please select a valid payment method'),

    body('attendeeDetails')
      .optional()
      .isArray()
      .withMessage('Attendee details must be an array'),

    body('attendeeDetails.*.name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Attendee name must be between 2 and 50 characters'),

    body('attendeeDetails.*.email')
      .optional()
      .isEmail()
      .withMessage('Please provide a valid attendee email')
  ],

  update: [
    body('status')
      .optional()
      .isIn(['pending', 'confirmed', 'cancelled', 'refunded', 'used'])
      .withMessage('Please provide a valid status'),

    body('notes')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Notes cannot exceed 500 characters')
  ]
};

// General validation rules
const generalValidation = {
  id: [
    param('id')
      .isMongoId()
      .withMessage('Please provide a valid ID')
  ],

  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),

    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ],

  search: [
    query('search')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Search term must be between 1 and 100 characters')
  ]
};

module.exports = {
  handleValidationErrors,
  userValidation,
  eventValidation,
  bookingValidation,
  generalValidation
};