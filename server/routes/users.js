const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, upgradeToSeller } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/:id', getProfile);
router.put('/profile', protect, updateProfile);
router.put('/become-seller', protect, upgradeToSeller);

module.exports = router;
