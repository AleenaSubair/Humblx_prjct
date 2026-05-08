const Shift = require('../models/Shift');

// Get all shifts 
exports.getShifts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.weekStart) {
      const start = new Date(req.query.weekStart);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      filter.weekStart = { $gte: start, $lt: end };
    }
    const shifts = await Shift.find(filter);
    res.json(shifts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add multiple shifts
exports.addShifts = async (req, res) => {
  try {
    // Expecting an array of shift objects
    const shiftsData = Array.isArray(req.body) ? req.body : [req.body];
    const newShifts = await Shift.insertMany(shiftsData);
    res.status(201).json(newShifts);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete a shift
exports.deleteShift = async (req, res) => {
  try {
    const shift = await Shift.findByIdAndDelete(req.params.id);
    if (!shift) return res.status(404).json({ message: 'Shift not found' });
    res.json({ message: 'Shift deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
