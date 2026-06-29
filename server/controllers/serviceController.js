const ServiceRequest = require('../models/ServiceRequest');
const Entrepreneur = require('../models/Entrepreneur');

// @desc  Create service request (customer)
// @route POST /api/services
exports.createRequest = async (req, res) => {
  try {
    const { entrepreneurId, description, scheduledDate, budget, notes, address } = req.body;
    const request = await ServiceRequest.create({
      customerId: req.user._id,
      entrepreneurId,
      description,
      scheduledDate,
      budget,
      notes,
      address,
    });
    res.status(201).json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get my service requests (customer)
// @route GET /api/services/mine
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ customerId: req.user._id })
      .populate({ path: 'entrepreneurId', populate: { path: 'userId', select: 'name avatar' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get incoming requests (entrepreneur)
// @route GET /api/services/incoming
exports.getIncomingRequests = async (req, res) => {
  try {
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    if (!profile) return res.json({ success: true, requests: [] });
    const requests = await ServiceRequest.find({ entrepreneurId: profile._id })
      .populate('customerId', 'name avatar email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Update request status (entrepreneur)
// @route PUT /api/services/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const profile = await Entrepreneur.findOne({ userId: req.user._id });
    const request = await ServiceRequest.findOneAndUpdate(
      { _id: req.params.id, entrepreneurId: profile._id },
      { status },
      { new: true }
    );
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Cancel service request (customer)
// @route PUT /api/services/:id/cancel
exports.cancelRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findOneAndUpdate(
      { _id: req.params.id, customerId: req.user._id, status: 'pending' },
      { status: 'cancelled' },
      { new: true }
    );
    if (!request) return res.status(404).json({ success: false, message: 'Request not found or cannot be cancelled' });
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
