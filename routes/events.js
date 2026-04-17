const express = require('express');
const router = express.Router();
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { eventValidation, generalValidation, handleValidationErrors } = require('../middleware/validation');
const eventController = require('../controllers/eventController');

// Public routes
router.get('/', optionalAuth, generalValidation.pagination, generalValidation.search, handleValidationErrors, eventController.getEvents);
router.get('/featured', eventController.getFeaturedEvents);
router.get('/categories', eventController.getCategories);
router.get('/:id', optionalAuth, generalValidation.id, handleValidationErrors, eventController.getEvent);

// Protected routes (users)
router.post('/:id/like', protect, generalValidation.id, handleValidationErrors, eventController.likeEvent);
router.post('/:id/rate', protect, generalValidation.id, handleValidationErrors, eventController.rateEvent);

// Admin routes
router.post('/', protect, adminOnly, eventValidation.create, handleValidationErrors, eventController.createEvent);
router.put('/:id', protect, adminOnly, generalValidation.id, eventValidation.update, handleValidationErrors, eventController.updateEvent);
router.delete('/:id', protect, adminOnly, generalValidation.id, handleValidationErrors, eventController.deleteEvent);
router.get('/admin/all', protect, adminOnly, eventController.getAllEventsAdmin);

module.exports = router;