const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    entrepreneurId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entrepreneur', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    images: [{ type: String }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    stock: { type: Number, default: 10 },
    isAvailable: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
