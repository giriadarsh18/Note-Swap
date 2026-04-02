const express = require('express');
const router = express.Router();
const { getNotes, getNoteById, createNote, updateNote, deleteNote, getMyNotes } = require('../controllers/noteController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getNotes);
router.get('/my-notes', protect, authorize('seller', 'admin'), getMyNotes);
router.get('/:id', getNoteById);
router.post('/', protect, authorize('seller', 'admin'),
  upload.fields([{ name: 'fullPdf', maxCount: 1 }, { name: 'samplePdf', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]),
  createNote
);
router.put('/:id', protect, authorize('seller', 'admin'), updateNote);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteNote);

module.exports = router;
