const express = require('express');
const router = express.Router();
const {
  getEntrepreneurs,
  getEntrepreneur,
  createOrUpdateProfile,
  toggleAvailability,
  getMyProfile,
} = require('../controllers/entrepreneurController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getEntrepreneurs);
router.get('/me', protect, authorize('entrepreneur'), getMyProfile);
router.post('/profile', protect, authorize('entrepreneur'), createOrUpdateProfile);
router.put('/availability', protect, authorize('entrepreneur'), toggleAvailability);
router.get('/:id', getEntrepreneur);

module.exports = router;
