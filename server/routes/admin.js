const express = require('express');
const router = express.Router();
const {
  getAllEntrepreneurs, approveEntrepreneur, getAnalytics, getAllOrders, getAllUsers, getCategories,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/entrepreneurs', getAllEntrepreneurs);
router.put('/entrepreneurs/:id/approve', approveEntrepreneur);
router.get('/analytics', getAnalytics);
router.get('/orders', getAllOrders);
router.get('/users', getAllUsers);
router.get('/categories', getCategories);

module.exports = router;
