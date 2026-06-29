const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');

// @desc  Get all products
// @route GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const filter = { isAvailable: true };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
      if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }
    if (search) filter.title = { $regex: search, $options: 'i' };

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate({ path: 'entrepreneurId', populate: { path: 'userId', select: 'name avatar' } })
      .populate('category', 'name slug icon')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ success: true, count: products.length, total, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get single product
// @route GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate({ path: 'entrepreneurId', populate: { path: 'userId', select: 'name avatar' } })
      .populate('category', 'name slug icon');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Create product (entrepreneur)
// @route POST /api/products
exports.createProduct = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Entrepreneur profile not found' });
    if (!profile.isApproved) return res.status(403).json({ success: false, message: 'Account not yet approved by admin' });

    const product = await Product.create({ ...req.body, entrepreneurId: profile._id });
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Update product
// @route PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, entrepreneurId: profile._id },
      req.body,
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found or not yours' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Delete product
// @route DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    const product = await Product.findOneAndDelete({ _id: req.params.id, entrepreneurId: profile._id });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found or not yours' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get my products (entrepreneur)
// @route GET /api/products/mine
exports.getMyProducts = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    if (!profile) return res.json({ success: true, products: [] });
    const products = await Product.find({ entrepreneurId: profile._id }).populate('category', 'name slug');
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
