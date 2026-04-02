const express = require('express');
const router = express.Router();
const { createStripeSession, stripeWebhook, createRazorpayOrder, verifyRazorpay, freeDownload } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const express2 = require('express');

// Stripe webhook needs raw body
router.post('/stripe/webhook', express2.raw({ type: 'application/json' }), stripeWebhook);
router.post('/stripe/:noteId', protect, createStripeSession);
router.post('/razorpay/:noteId', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpay);
router.get('/free/:noteId', protect, freeDownload);

module.exports = router;
