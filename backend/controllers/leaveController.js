const mongoose = require('mongoose');
const Leave = require('../models/Leave');

// Get all leave applications (Admin view)
exports.getAllLeaves = async (req, res) => {
  try {
    // Leaves are stored in the 'humblx' database by the staff mobile app
    const db = mongoose.connection.useDb('humblx');
    const LeaveModel = db.models.Leave || db.model('Leave', Leave.schema);

    const { status } = req.query;
    let query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    const leaves = await LeaveModel.find(query).sort({ appliedAt: -1 });
    console.log(`[LEAVE] Sending ${leaves.length} leave applications to frontend`);
    res.json(leaves);
  } catch (error) {
    console.error('Error fetching all leaves:', error);
    res.status(500).json({ message: 'Server error fetching leaves' });
  }
};

// Approve or Reject a leave application
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const db = mongoose.connection.useDb('humblx');
    const LeaveModel = db.models.Leave || db.model('Leave', Leave.schema);

    const updatedLeave = await LeaveModel.findByIdAndUpdate(
      id,
      {
        $set: {
          status,
          adminNote: adminNote || '',
          reviewedAt: new Date()
        }
      },
      { new: true }
    );

    if (!updatedLeave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    console.log(`[LEAVE] ${status}: Leave ID ${id} for Staff ${updatedLeave.staffId}`);
    res.json({ message: `Leave ${status.toLowerCase()} successfully`, leave: updatedLeave });
  } catch (error) {
    console.error('Error updating leave status:', error);
    res.status(500).json({ message: 'Server error updating leave status' });
  }
};
