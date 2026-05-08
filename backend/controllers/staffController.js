const Staff = require('../models/Staff');

// Get all staff
exports.getStaff = async (req, res) => {
  try {
    const staff = await Staff.find();
    res.json(staff);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a staff member
exports.createStaff = async (req, res) => {
  const staffData = { ...req.body };
  
  // Auto-generate staffId if not provided
  if (!staffData.staffId) {
    const count = await Staff.countDocuments();
    staffData.staffId = `STF-${1000 + count + 1}`;
  }

  const staff = new Staff(staffData);
  try {
    const newStaff = await staff.save();

    // INTEGRATION: Automatically register in the Staff App
    try {
      const http = require('http');
      const staffAppData = JSON.stringify({
        fullName: newStaff.name,
        email: newStaff.email,
        department: newStaff.role || 'Housekeeping',
        staffId: newStaff.staffId
      });

      const options = {
        hostname: 'localhost',
        port: 5001,
        path: '/api/auth/create-staff',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': staffAppData.length
        }
      };

      const staffAppReq = http.request(options);
      staffAppReq.on('error', (e) => console.error(`Error notifying Staff App: ${e.message}`));
      staffAppReq.write(staffAppData);
      staffAppReq.end();
      
      console.log(`Notified Staff App about new staff: ${newStaff.email}`);
    } catch (integrationError) {
      console.error('Failed to notify Staff App backend:', integrationError.message);
    }

    res.status(201).json(newStaff);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update a staff member
exports.updateStaff = async (req, res) => {
  try {
    // Support both MongoDB _id and custom staffId
    const query = req.params.id.startsWith('STF-') 
      ? { staffId: req.params.id } 
      : { _id: req.params.id };
    const updatedStaff = await Staff.findOneAndUpdate(query, req.body, { new: true });
    if (!updatedStaff) return res.status(404).json({ message: 'Staff member not found' });
    res.json(updatedStaff);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete a staff member
exports.deleteStaff = async (req, res) => {
  try {
    const query = req.params.id.startsWith('STF-')
      ? { staffId: req.params.id }
      : { _id: req.params.id };
    const staff = await Staff.findOneAndDelete(query);
    if (!staff) return res.status(404).json({ message: 'Staff member not found' });
    res.json({ message: 'Staff member deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
