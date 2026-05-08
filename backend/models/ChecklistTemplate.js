const mongoose = require('mongoose');

const checklistTemplateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    default: 'Housekeeping',
  },
  targetRole: {
    type: String,
    default: 'All',
  },
  recurrence: {
    type: String,
    enum: ['Daily', 'Shift', 'Weekly', 'On-Demand'],
    default: 'Daily',
  },
  items: {
    type: [String],
    default: [],
  },
  isDraft: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ChecklistTemplate', checklistTemplateSchema);
