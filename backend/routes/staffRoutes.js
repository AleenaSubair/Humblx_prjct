const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { sendStaffInviteEmail } = require('../services/emailService');
const bcrypt = require('bcryptjs');
const Staff = require('../models/Staff');

router.get('/', staffController.getStaff);
router.post('/', staffController.createStaff);
router.put('/:id', staffController.updateStaff);
router.delete('/:id', staffController.deleteStaff);

// POST /api/staff/invite — send invite email with temp password
router.post('/invite', async (req, res) => {
    try {
        const { staffId } = req.body;

        const staff = await Staff.findOne(
            staffId.startsWith('STF-') ? { staffId } : { _id: staffId }
        );

        if (!staff) {
            return res.status(404).json({ message: 'Staff member not found' });
        }

        if (!staff.email) {
            return res.status(400).json({ message: 'Staff member has no email address on record' });
        }

        // Generate a temp password
        const tempPassword = Math.random().toString(36).slice(-8).toUpperCase();

        // INTEGRATION: Also notify Staff App during "Invite" 
        try {
            const http = require('http');
            const staffAppData = JSON.stringify({
                fullName: staff.name,
                email: staff.email,
                department: staff.role || 'Housekeeping',
                staffId: staff.staffId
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
            staffAppReq.on('error', (e) => console.error(`Staff App Sync Error: ${e.message}`));
            staffAppReq.write(staffAppData);
            staffAppReq.end();
        } catch (syncErr) {
            console.error('Staff App Sync Failed:', syncErr.message);
        }

        await sendStaffInviteEmail({
            toEmail: staff.email,
            staffName: staff.name,
            tempPassword,
            role: staff.subRole || staff.role || 'Staff',
            staffId: staff.staffId,
        });

        res.json({ message: `Invite sent successfully to ${staff.email}` });
    } catch (err) {
        console.error('Invite email error:', err.message || err);
        res.status(500).json({ message: err.message || 'Failed to send invite email' });
    }
});

module.exports = router;

