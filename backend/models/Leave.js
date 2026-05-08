const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  staffId: { type: String, required: true },
  email: { type: String },
  fullName: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true },
  status: { type: String, default: 'Pending' }, // 'Pending', 'Approved', 'Rejected'
  adminNote: { type: String },
  reviewedAt: { type: Date },
  appliedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
