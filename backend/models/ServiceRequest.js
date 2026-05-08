const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  staffId: { type: String, required: true },
  staffName: { type: String },
  type: { type: String, required: true },
  details: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'dept_assigned', 'worker_assigned', 'in_progress', 'completed', 'rejected'],
    default: 'pending' 
  },
  priority: { type: String, default: 'medium' },
  department: { type: String }, // Assigned by Main Admin (Option A)
  assignedDepartment: { type: String }, // Assigned by Main Admin (Option B - from other panel)
  assignedWorkerId: { type: String }, // Assigned by Dept Admin
  assignedWorkerName: { type: String }, // Assigned by Dept Admin
  assignedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Explicitly use the 'test' database for this model if needed, 
// but we'll handle the connection in the controller/route
module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
