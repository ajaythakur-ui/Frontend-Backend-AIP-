const express = require('express');
const router = express.Router();
const { protect, adminOnly, ownerOrAdmin } = require('../middleware/auth');
const { bookingValidation, generalValidation, handleValidationErrors } = require('../middleware/validation');
const bookingController = require('../controllers/bookingController');

// Protected routes (users)
router.get('/my-bookings', protect, bookingController.getUserBookings);
router.post('/', protect, bookingValidation.create, handleValidationErrors, bookingController.createBooking);
router.get('/:id', protect, ownerOrAdmin(), generalValidation.id, handleValidationErrors, bookingController.getBooking);
router.put('/:id/cancel', protect, ownerOrAdmin(), generalValidation.id, handleValidationErrors, bookingController.cancelBooking);

// Admin routes
router.get('/admin/all', protect, adminOnly, bookingController.getAllBookings);
router.put('/:id/status', protect, adminOnly, generalValidation.id, bookingValidation.update, handleValidationErrors, bookingController.updateBookingStatus);
router.put('/:id/refund', protect, adminOnly, generalValidation.id, handleValidationErrors, bookingController.refundBooking);
router.get('/:id/check-in', protect, adminOnly, generalValidation.id, handleValidationErrors, bookingController.checkInBooking);

module.exports = router;