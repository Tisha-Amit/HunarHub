const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Entrepreneur = require('../models/Entrepreneur');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @desc  Register
// @route POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone, location } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password, role: role || 'customer', phone, location });
    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Login
// @route POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = signToken(user._id);

    let entrepreneurProfile = null;
    if (user.role === 'entrepreneur') {
      entrepreneurProfile = await Entrepreneur.findOne({ userId: user._id });
    }

    res.json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
      entrepreneurProfile,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get current user
// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = req.user;
    let entrepreneurProfile = null;
    if (user.role === 'entrepreneur') {
      entrepreneurProfile = await Entrepreneur.findOne({ userId: user._id }).populate('category');
    }
    res.json({ success: true, user, entrepreneurProfile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
