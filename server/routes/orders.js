const express = require('express');
const router = express.Router();
const { getMyOrders, getDownloadLink, getMySales } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-orders', protect, getMyOrders);
router.get('/my-sales', protect, authorize('seller', 'admin'), getMySales);
router.get('/download/:orderId', protect, getDownloadLink);

module.exports = router;
