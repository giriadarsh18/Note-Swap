const express = require('express');
const router = express.Router();
const { addReview, getNoteReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.post('/:noteId', protect, addReview);
router.get('/:noteId', getNoteReviews);

module.exports = router;
