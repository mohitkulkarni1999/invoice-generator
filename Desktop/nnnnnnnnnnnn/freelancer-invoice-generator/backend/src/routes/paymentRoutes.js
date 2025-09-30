const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

// Public route
router.get('/pricing', paymentController.getPricing);

// Protected routes
router.use(authenticate);
router.post('/checkout', paymentController.createCheckoutSession);
router.post('/verify', paymentController.verifyPayment);
router.get('/history', paymentController.getPaymentHistory);

module.exports = router;
