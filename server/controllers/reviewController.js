const Review = require('../models/Review');
const Entrepreneur = require('../models/Entrepreneur');

// @desc  Create review (customer)
// @route POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const { entrepreneurId, rating, comment, type, refId } = req.body;
    const review = await Review.create({
      reviewerId: req.user._id,
      entrepreneurId,
      rating,
      comment,
      type,
      refId,
    });

    // Update entrepreneur average rating
    const reviews = await Review.find({ entrepreneurId });
    const avg = reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
    await Entrepreneur.findByIdAndUpdate(entrepreneurId, {
      rating: Math.round(avg * 10) / 10,
      totalReviews: reviews.length,
    });

    res.status(201).json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get reviews for entrepreneur
// @route GET /api/reviews/entrepreneur/:id
exports.getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ entrepreneurId: req.params.id })
      .populate('reviewerId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
