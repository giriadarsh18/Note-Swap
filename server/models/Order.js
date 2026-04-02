const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  note: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentMethod: { type: String, enum: ['stripe', 'razorpay', 'free'] },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  stripeSessionId: { type: String },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  downloadUrl: { type: String },
  downloadExpiry: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
