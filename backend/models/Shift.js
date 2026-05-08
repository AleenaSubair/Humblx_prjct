const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
  staffId: {
    type: String, 
    required: true,
  },
  weekStart: {
    type: Date,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  subRole: {
    type: String,
    required: true,
  },
  day: {
    type: String,
    required: true,
    enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  time: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: 'Assignment',
  },
  zone: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    default: 'bg-primary/5 text-primary border-primary/20',
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Shift', shiftSchema);
