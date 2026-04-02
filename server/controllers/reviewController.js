const Review = require('../models/Review');
const Note = require('../models/Note');
const Order = require('../models/Order');

exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const noteId = req.params.noteId;

    // Verify buyer purchased it
    const order = await Order.findOne({ buyer: req.user._id, note: noteId, paymentStatus: 'paid' });
    if (!order) return res.status(403).json({ success: false, message: 'Purchase required to review' });

    const existing = await Review.findOne({ note: noteId, buyer: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Already reviewed' });

    await Review.create({ note: noteId, buyer: req.user._id, rating, comment });

    // Update note's avg rating
    const reviews = await Review.find({ note: noteId });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Note.findByIdAndUpdate(noteId, { averageRating: avg.toFixed(1), numReviews: reviews.length });

    res.status(201).json({ success: true, message: 'Review added' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getNoteReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ note: req.params.noteId })
      .populate('buyer', 'name avatar')
      .sort('-createdAt');
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
