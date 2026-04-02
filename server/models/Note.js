const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: {
    university: { type: String, required: true },
    subject: { type: String, required: true },
    semester: { type: String, required: true },
    type: { type: String, enum: ['notes', 'question_paper', 'study_guide', 'other'], default: 'notes' },
  },
  price: { type: Number, required: true, min: 0 },
  isFree: { type: Boolean, default: false },
  fullPdfUrl: { type: String, required: true },     // S3 private
  samplePdfUrl: { type: String },                    // S3 public
  thumbnailUrl: { type: String },
  pages: { type: Number },
  tags: [String],
  slug: { type: String, unique: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  adminNote: { type: String },
  downloads: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
}, { timestamps: true });

noteSchema.index({ 'category.university': 1, 'category.subject': 1 });
noteSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Note', noteSchema);
