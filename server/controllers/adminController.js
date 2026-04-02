const Note = require('../models/Note');
const User = require('../models/User');
const Order = require('../models/Order');

exports.getPendingNotes = async (req, res) => {
  try {
    const notes = await Note.find({ status: 'pending' }).populate('seller', 'name email').sort('-createdAt');
    res.json({ success: true, notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.rejectNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id, { status: 'rejected', adminNote: req.body.reason }, { new: true }
    );
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.banUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBanned: true }, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalNotes, totalOrders, revenueData] = await Promise.all([
      User.countDocuments(),
      Note.countDocuments({ status: 'approved' }),
      Order.countDocuments({ paymentStatus: 'paid' }),
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    const totalRevenue = revenueData[0]?.total || 0;
    res.json({ success: true, stats: { totalUsers, totalNotes, totalOrders, totalRevenue, platformRevenue: totalRevenue * 0.2 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
