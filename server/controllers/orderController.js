const Order = require('../models/Order');
const Product = require('../models/Product');
const Entrepreneur = require('../models/Entrepreneur');

// @desc  Create order (customer)
// @route POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, notes } = req.body;
    // Calculate total and get entrepreneurId from first product
    let totalAmount = 0;
    let entrepreneurId;
    const enrichedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      totalAmount += product.price * item.quantity;
      if (!entrepreneurId) entrepreneurId = product.entrepreneurId;
      enrichedItems.push({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0] || '',
      });
    }

    const order = await Order.create({
      customerId: req.user._id,
      items: enrichedItems,
      entrepreneurId,
      totalAmount,
      shippingAddress,
      notes,
      paymentStatus: 'paid', // mock payment
    });

    // Update entrepreneur earnings
    await Entrepreneur.findByIdAndUpdate(entrepreneurId, { $inc: { totalEarnings: totalAmount } });

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get my orders (customer)
// @route GET /api/orders/mine
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .populate({ path: 'entrepreneurId', populate: { path: 'userId', select: 'name avatar' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get entrepreneur orders
// @route GET /api/orders/entrepreneur
exports.getEntrepreneurOrders = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    if (!profile) return res.json({ success: true, orders: [] });
    const orders = await Order.find({ entrepreneurId: profile._id })
      .populate('customerId', 'name avatar email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Update order status
// @route PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
