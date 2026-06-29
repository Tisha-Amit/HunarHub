const mongoose = require('mongoose');

const entrepreneurSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    businessName: { type: String, required: true },
    bio: { type: String, default: '' },
    skills: [{ type: String }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    location: { type: String, default: '' },
    phone: { type: String, default: '' },
    isApproved: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    experience: { type: String, default: '' },
    priceRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },
    portfolio: [{ type: String }],
    bannerImage: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Entrepreneur', entrepreneurSchema);
