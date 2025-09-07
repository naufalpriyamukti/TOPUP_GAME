const express = require('express');
const OrderController = require('../controllers/OrderController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { validateOrder } = require('../middlewares/validation');

const router = express.Router();

// User routes
router.post('/', authenticateToken, validateOrder, OrderController.createOrder);
router.get('/my-orders', authenticateToken, OrderController.getUserOrders);
router.get('/:id', authenticateToken, OrderController.getOrderById);
router.post('/:id/payment', authenticateToken, OrderController.createPayment);

// Admin routes
router.get('/', authenticateToken, requireAdmin, OrderController.getAllOrders);
router.put('/:id/status', authenticateToken, requireAdmin, OrderController.updateOrderStatus);
router.get('/admin/dashboard-stats', authenticateToken, requireAdmin, OrderController.getDashboardStats);

// Midtrans webhook (no auth required)
router.post('/midtrans/notification', OrderController.handleMidtransNotification);

module.exports = router;