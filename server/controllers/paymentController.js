const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Razorpay = require('razorpay');
const Note = require('../models/Note');
const Order = require('../models/Order');
const User = require('../models/User');
const { getSignedDownloadUrl } = require('../utils/s3SignedUrl');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Stripe checkout session
exports.createStripeSession = async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId).populate('seller');
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    if (note.isFree) return res.status(400).json({ success: false, message: 'This note is free' });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'inr',
          product_data: { name: note.title, images: [note.thumbnailUrl].filter(Boolean) },
          unit_amount: Math.round(note.price * 100),
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/notes/${note._id}`,
      metadata: { noteId: note._id.toString(), buyerId: req.user._id.toString(), sellerId: note.seller._id.toString() },
    });

    await Order.create({
      buyer: req.user._id,
      note: note._id,
      seller: note.seller._id,
      amount: note.price,
      paymentMethod: 'stripe',
      stripeSessionId: session.id,
    });

    res.json({ success: true, sessionId: session.id, url: session.url });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Stripe webhook
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const order = await Order.findOne({ stripeSessionId: session.id });
    if (order) {
      order.paymentStatus = 'paid';
      const note = await Note.findById(order.note);
      const downloadUrl = await getSignedDownloadUrl(note.fullPdfUrl, 3600 * 24);
      order.downloadUrl = downloadUrl;
      order.downloadExpiry = new Date(Date.now() + 24 * 3600 * 1000);
      await order.save();
      await Note.findByIdAndUpdate(order.note, { $inc: { downloads: 1 } });
      // Give 80% to seller
      await User.findByIdAndUpdate(order.seller, { $inc: { earnings: order.amount * 0.8 } });
    }
  }
  res.json({ received: true });
};

// @desc    Create Razorpay order
exports.createRazorpayOrder = async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId).populate('seller');
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    const rpOrder = await razorpay.orders.create({
      amount: Math.round(note.price * 100),
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });

    await Order.create({
      buyer: req.user._id,
      note: note._id,
      seller: note.seller._id,
      amount: note.price,
      paymentMethod: 'razorpay',
      razorpayOrderId: rpOrder.id,
    });

    res.json({ success: true, order: rpOrder, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Verify Razorpay payment
exports.verifyRazorpay = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

    if (expectedSig !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.paymentStatus = 'paid';
    order.razorpayPaymentId = razorpay_payment_id;
    const note = await Note.findById(order.note);
    const downloadUrl = await getSignedDownloadUrl(note.fullPdfUrl, 3600 * 24);
    order.downloadUrl = downloadUrl;
    order.downloadExpiry = new Date(Date.now() + 24 * 3600 * 1000);
    await order.save();
    await Note.findByIdAndUpdate(order.note, { $inc: { downloads: 1 } });
    await User.findByIdAndUpdate(order.seller, { $inc: { earnings: order.amount * 0.8 } });

    res.json({ success: true, message: 'Payment verified', downloadUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Free download
exports.freeDownload = async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note || !note.isFree) return res.status(400).json({ success: false, message: 'Not a free note' });

    // Check if already ordered
    let order = await Order.findOne({ buyer: req.user._id, note: note._id });
    if (!order) {
      order = await Order.create({
        buyer: req.user._id,
        note: note._id,
        seller: note.seller,
        amount: 0,
        paymentMethod: 'free',
        paymentStatus: 'paid',
      });
      await Note.findByIdAndUpdate(note._id, { $inc: { downloads: 1 } });
    }

    const downloadUrl = await getSignedDownloadUrl(note.fullPdfUrl, 3600);
    res.json({ success: true, downloadUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
