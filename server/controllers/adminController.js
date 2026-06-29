const User = require('../models/User');
const Entrepreneur = require('../models/Entrepreneur');
const Order = require('../models/Order');
const ServiceRequest = require('../models/ServiceRequest');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Category = require('../models/Category');

// @desc  Get all entrepreneurs (admin)
// @route GET /api/admin/entrepreneurs
exports.getAllEntrepreneurs = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status === 'pending') filter.isApproved = false;
    if (status === 'approved') filter.isApproved = true;

    const entrepreneurs = await Entrepreneur.find(filter)
      .populate('userId', 'name email avatar createdAt')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });
    res.json({ success: true, entrepreneurs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Approve/Reject entrepreneur
// @route PUT /api/admin/entrepreneurs/:id/approve
exports.approveEntrepreneur = async (req, res) => {
  try {
    const { approved } = req.body;
    const entrepreneur = await Entrepreneur.findByIdAndUpdate(
      req.params.id,
      { isApproved: approved },
      { new: true }
    ).populate('userId', 'name email');
    if (!entrepreneur) return res.status(404).json({ success: false, message: 'Entrepreneur not found' });
    res.json({ success: true, entrepreneur });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get analytics
// @route GET /api/admin/analytics
exports.getAnalytics = async (req, res) => {
  try {
    const [
      totalUsers,
      totalEntrepreneurs,
      approvedEntrepreneurs,
      pendingApprovals,
      totalOrders,
      totalServiceRequests,
      totalProducts,
      totalReviews,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Entrepreneur.countDocuments(),
      Entrepreneur.countDocuments({ isApproved: true }),
      Entrepreneur.countDocuments({ isApproved: false }),
      Order.countDocuments(),
      ServiceRequest.countDocuments(),
      Product.countDocuments(),
      Review.countDocuments(),
    ]);

    // Revenue
    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    // Orders by status
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Service requests by status
    const servicesByStatus = await ServiceRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Category breakdown
    const categoryBreakdown = await Entrepreneur.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $unwind: { path: '$cat', preserveNullAndEmpty: true } },
    ]);

    res.json({
      success: true,
      analytics: {
        totalUsers,
        totalEntrepreneurs,
        approvedEntrepreneurs,
        pendingApprovals,
        totalOrders,
        totalServiceRequests,
        totalProducts,
        totalReviews,
        totalRevenue,
        ordersByStatus,
        servicesByStatus,
        categoryBreakdown,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all orders (admin)
// @route GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customerId', 'name email')
      .populate({ path: 'entrepreneurId', populate: { path: 'userId', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all users (admin)
// @route GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get/Create categories
// @route GET POST /api/admin/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
