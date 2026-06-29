const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getEntrepreneurOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createOrder);
router.get('/mine', protect, authorize('customer'), getMyOrders);
router.get('/entrepreneur', protect, authorize('entrepreneur'), getEntrepreneurOrders);
router.put('/:id/status', protect, authorize('entrepreneur', 'admin'), updateOrderStatus);

module.exports = router;
