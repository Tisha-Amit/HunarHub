const express = require('express');
const router = express.Router();
const {
  createRequest, getMyRequests, getIncomingRequests, updateStatus, cancelRequest,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createRequest);
router.get('/mine', protect, authorize('customer'), getMyRequests);
router.get('/incoming', protect, authorize('entrepreneur'), getIncomingRequests);
router.put('/:id/status', protect, authorize('entrepreneur'), updateStatus);
router.put('/:id/cancel', protect, authorize('customer'), cancelRequest);

module.exports = router;
