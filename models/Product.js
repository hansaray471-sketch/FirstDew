const mongoose = require('mongoose');

const sizeSchema = new mongoose.Schema({
  label: { type: String }, // e.g. "1yr", "2yr", "4yr"
  inStock: { type: Boolean, default: true },
}, { _id: false });

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  images: [{ type: String }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  collection: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection' },
  sizes: [sizeSchema],
  mrp: { type: Number, required: true },
  dealerPrice: { type: Number, required: true },
  description: { type: String, trim: true },
  isActive: { type: Boolean, default: true },
  isNewArrival: { type: Boolean, default: true },
}, { timestamps: true, suppressReservedKeysWarning: true });

module.exports = mongoose.model('Product', productSchema);
