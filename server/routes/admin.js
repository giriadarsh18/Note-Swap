const express = require('express');
const router = express.Router();
const { getPendingNotes, approveNote, rejectNote, getAllUsers, banUser, getStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', getStats);
router.get('/notes/pending', getPendingNotes);
router.put('/notes/:id/approve', approveNote);
router.put('/notes/:id/reject', rejectNote);
router.get('/users', getAllUsers);
router.put('/users/:id/ban', banUser);

module.exports = router;
