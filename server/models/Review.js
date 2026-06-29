const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entrepreneurId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entrepreneur', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
    type: { type: String, enum: ['order', 'service'], default: 'service' },
    refId: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
