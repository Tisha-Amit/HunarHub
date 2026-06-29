const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct, getMyProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getProducts);
router.get('/mine', protect, authorize('entrepreneur'), getMyProducts);
router.post('/', protect, authorize('entrepreneur'), createProduct);
router.get('/:id', getProduct);
router.put('/:id', protect, authorize('entrepreneur'), updateProduct);
router.delete('/:id', protect, authorize('entrepreneur'), deleteProduct);

module.exports = router;
