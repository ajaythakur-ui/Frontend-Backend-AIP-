const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { userValidation, handleValidationErrors } = require('../middleware/validation');
const authController = require('../controllers/authController');

// Public routes
router.post('/register', userValidation.register, handleValidationErrors, authController.register);
router.post('/login', userValidation.login, handleValidationErrors, authController.login);
router.post('/logout', authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);
router.post('/verify-email/:token', authController.verifyEmail);

// Protected routes
router.get('/me', protect, authController.getMe);
router.put('/update-profile', protect, userValidation.updateProfile, handleValidationErrors, authController.updateProfile);
router.put('/change-password', protect, userValidation.changePassword, handleValidationErrors, authController.changePassword);
router.post('/resend-verification', protect, authController.resendVerification);

module.exports = router;