const mongoose = require('mongoose');

const checklistAssignmentSchema = new mongoose.Schema({
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChecklistTemplate',
    required: true,
  },
  staffId: {
    type: String, 
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'wip', 'completed'],
    default: 'pending',
  },
  startedAt: {
    type: Date,
  },
  completedAt: {
    type: Date,
  },
  responses: [{
    itemText: String,
    isChecked: {
      type: Boolean,
      default: false,
    },
    timestamp: Date,
  }],
  isOverdue: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ChecklistAssignment', checklistAssignmentSchema);
