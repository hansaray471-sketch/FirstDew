const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  season: { type: String, enum: ['Summer', 'Winter', 'Eid', 'Festive', 'All Season'], required: true },
  year: { type: Number, required: true },
  coverImage: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Collection', collectionSchema);
