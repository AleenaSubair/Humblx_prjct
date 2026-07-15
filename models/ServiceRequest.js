const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  staffId: { type: String, required: true },
  staffName: { type: String },
  type: { type: String, required: true },
  details: { type: String, required: true },
  status: { type: String, default: 'pending' },
  priority: { type: String, default: 'medium' },
  department: { type: String },
  assignedWorkerId: { type: String },
  assignedWorkerName: { type: String },
  assignedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
