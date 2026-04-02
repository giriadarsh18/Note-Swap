const Note = require('../models/Note');
const slugify = require('slugify');
const { v4: uuidv4 } = require('uuid');

// @desc    Get all approved notes (with search & filters)
exports.getNotes = async (req, res) => {
  try {
    const { keyword, university, subject, semester, type, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const query = { status: 'approved' };
    if (keyword) query.$text = { $search: keyword };
    if (university) query['category.university'] = university;
    if (subject) query['category.subject'] = subject;
    if (semester) query['category.semester'] = semester;
    if (type) query['category.type'] = type;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    const skip = (page - 1) * limit;
    const [notes, total] = await Promise.all([
      Note.find(query).populate('seller', 'name avatar university').sort('-createdAt').skip(skip).limit(Number(limit)),
      Note.countDocuments(query),
    ]);
    res.json({ success: true, notes, total, pages: Math.ceil(total / limit), page: Number(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single note
exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, status: 'approved' }).populate('seller', 'name avatar university bio');
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create note (seller)
exports.createNote = async (req, res) => {
  try {
    const { title, description, price, university, subject, semester, type, tags, pages } = req.body;
    const files = req.files;
    if (!files?.fullPdf) return res.status(400).json({ success: false, message: 'Full PDF required' });

    const slug = `${slugify(title, { lower: true })}-${uuidv4().slice(0, 6)}`;
    const note = await Note.create({
      title, description,
      price: Number(price),
      isFree: Number(price) === 0,
      seller: req.user._id,
      category: { university, subject, semester, type: type || 'notes' },
      fullPdfUrl: files.fullPdf[0].key,
      samplePdfUrl: files.samplePdf?.[0]?.key || '',
      thumbnailUrl: files.thumbnail?.[0]?.location || '',
      tags: tags ? JSON.parse(tags) : [],
      pages: Number(pages) || 0,
      slug,
    });
    res.status(201).json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update note
exports.updateNote = async (req, res) => {
  try {
    let note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    if (note.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    note = await Note.findByIdAndUpdate(req.params.id, { ...req.body, status: 'pending' }, { new: true, runValidators: true });
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete note
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    if (note.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await note.deleteOne();
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get seller's own notes
exports.getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({ seller: req.user._id }).sort('-createdAt');
    res.json({ success: true, notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
