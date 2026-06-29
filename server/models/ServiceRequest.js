const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entrepreneurId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entrepreneur', required: true },
    description: { type: String, required: true },
    scheduledDate: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    budget: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
