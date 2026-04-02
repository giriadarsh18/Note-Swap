const Order = require('../models/Order');
const { getSignedDownloadUrl } = require('../utils/s3SignedUrl');
const Note = require('../models/Note');

// @desc    Get my purchases
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id, paymentStatus: 'paid' })
      .populate('note', 'title thumbnailUrl price category')
      .populate('seller', 'name')
      .sort('-createdAt');
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get download link for purchased note
exports.getDownloadLink = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, buyer: req.user._id, paymentStatus: 'paid' });
    if (!order) return res.status(404).json({ success: false, message: 'Purchase not found' });
    const note = await Note.findById(order.note);
    const downloadUrl = await getSignedDownloadUrl(note.fullPdfUrl, 3600);
    res.json({ success: true, downloadUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Seller sales
exports.getMySales = async (req, res) => {
  try {
    const orders = await Order.find({ seller: req.user._id, paymentStatus: 'paid' })
      .populate('note', 'title price')
      .populate('buyer', 'name email')
      .sort('-createdAt');
    const totalEarnings = orders.reduce((sum, o) => sum + o.amount * 0.8, 0);
    res.json({ success: true, orders, totalEarnings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
