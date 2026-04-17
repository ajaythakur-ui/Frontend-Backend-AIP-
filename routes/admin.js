const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const userController = require('../controllers/userController');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');

// User management routes
router.get('/users', protect, adminOnly, userController.getUsers);
router.get('/users/:id', protect, adminOnly, userController.getUser);
router.put('/users/:id', protect, adminOnly, userController.updateUser);
router.delete('/users/:id', protect, adminOnly, userController.deleteUser);
router.put('/users/:id/status', protect, adminOnly, userController.updateUserStatus);

// Event management routes
router.get('/events', protect, adminOnly, eventController.getAllEventsAdmin);
router.post('/events', protect, adminOnly, eventController.createEvent);
router.put('/events/:id', protect, adminOnly, eventController.updateEvent);
router.delete('/events/:id', protect, adminOnly, eventController.deleteEvent);

// Booking management routes
router.get('/bookings', protect, adminOnly, bookingController.getAllBookings);
router.get('/bookings/:id', protect, adminOnly, bookingController.getBooking);
router.put('/bookings/:id/status', protect, adminOnly, bookingController.updateBookingStatus);
router.delete('/bookings/:id', protect, adminOnly, bookingController.deleteBooking);

// Statistics and analytics
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const User = require('../models/User');
    const Event = require('../models/Event');
    const Booking = require('../models/Booking');

    const [totalUsers, totalEvents, totalBookings, recentBookings] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Event.countDocuments({ date: { $gte: new Date() } }),
      Booking.countDocuments(),
      Booking.find()
        .populate('user', 'name email')
        .populate('event', 'title date')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('numberOfTickets totalAmount status createdAt')
    ]);

    const totalRevenue = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalEvents,
        totalBookings,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentBookings
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch statistics',
      message: 'Something went wrong while fetching admin statistics'
    });
  }
});

module.exports = router;