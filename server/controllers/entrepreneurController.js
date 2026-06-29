const Entrepreneur = require('../models/Entrepreneur');
const User = require('../models/User');
const Review = require('../models/Review');

// @desc  Get all approved entrepreneurs with filters
// @route GET /api/entrepreneurs
exports.getEntrepreneurs = async (req, res) => {
  try {
    const { category, location, minPrice, maxPrice, search, page = 1, limit = 12 } = req.query;
    const filter = { isApproved: true };
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (minPrice || maxPrice) {
      filter['priceRange.min'] = { $gte: Number(minPrice) || 0 };
      if (maxPrice) filter['priceRange.max'] = { $lte: Number(maxPrice) };
    }

    let query = Entrepreneur.find(filter)
      .populate('userId', 'name avatar email')
      .populate('category', 'name slug icon color');

    if (search) {
      query = Entrepreneur.find({
        ...filter,
        $or: [
          { businessName: { $regex: search, $options: 'i' } },
          { skills: { $elemMatch: { $regex: search, $options: 'i' } } },
          { bio: { $regex: search, $options: 'i' } },
        ],
      })
        .populate('userId', 'name avatar email')
        .populate('category', 'name slug icon color');
    }

    const total = await Entrepreneur.countDocuments(filter);
    const entrepreneurs = await query
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ rating: -1 });

    res.json({ success: true, count: entrepreneurs.length, total, entrepreneurs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get single entrepreneur
// @route GET /api/entrepreneurs/:id
exports.getEntrepreneur = async (req, res) => {
  try {
    const entrepreneur = await Entrepreneur.findById(req.params.id)
      .populate('userId', 'name avatar email phone location')
      .populate('category', 'name slug icon');
    if (!entrepreneur) return res.status(404).json({ success: false, message: 'Entrepreneur not found' });

    const reviews = await Review.find({ entrepreneurId: entrepreneur._id })
      .populate('reviewerId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ success: true, entrepreneur, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Create/Update entrepreneur profile
// @route POST /api/entrepreneurs/profile
exports.createOrUpdateProfile = async (req, res) => {
  try {
    const { businessName, bio, skills, category, location, phone, experience, priceRange, bannerImage } = req.body;
    let profile = await Entrepreneur.findOne({ userId: req.user._id });

    if (profile) {
      profile = await Entrepreneur.findOneAndUpdate(
        { userId: req.user._id },
        { businessName, bio, skills, category, location, phone, experience, priceRange, bannerImage },
        { new: true }
      ).populate('category', 'name slug icon');
    } else {
      profile = await Entrepreneur.create({
        userId: req.user._id,
        businessName, bio, skills, category, location, phone, experience, priceRange, bannerImage,
      });
    }

    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Toggle availability
// @route PUT /api/entrepreneurs/availability
exports.toggleAvailability = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    profile.isAvailable = !profile.isAvailable;
    await profile.save();
    res.json({ success: true, isAvailable: profile.isAvailable });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get my profile (entrepreneur)
// @route GET /api/entrepreneurs/me
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id }).populate('category');
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
