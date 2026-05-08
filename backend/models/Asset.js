const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  assetId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['operational', 'maintenance', 'offline', 'decommissioned'],
    default: 'operational',
  },
  purchaseDate: {
    type: String,
  },
  warrantyUntil: {
    type: String,
  },
  lastService: {
    type: String,
  },
  department: {
    type: String,
    default: 'Housekeeping',
  },
  quantity: {
    type: Number,
    default: 0,
  },
  minThreshold: {
    type: Number,
    default: 10,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Asset', assetSchema);
