const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  staffId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  subRole: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  task: {
    type: String,
    required: true,
  },
  completion: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['active', 'break', 'emergency', 'busy', 'offline'],
    default: 'offline',
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  phone: {
    type: String,
    required: true,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Staff', staffSchema);
