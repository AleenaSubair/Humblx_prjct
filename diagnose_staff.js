const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function diagnose() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected.");

        const Staff = require('./backend/models/Staff');
        const Shift = require('./backend/models/Shift');

        const names = ['Arjun', 'Nayana'];
        
        console.log("\n--- Staff Data ---");
        for (const name of names) {
            const staff = await Staff.findOne({ name: new RegExp(name, 'i') });
            if (staff) {
                console.log(`\nName: ${staff.name}`);
                console.log(`Role: ${staff.role}`);
                console.log(`Status: ${staff.status}`);
                console.log(`SubRole: ${staff.subRole}`);
                
                console.log("Shifts:");
                const shifts = await Shift.find({ name: staff.name });
                if (shifts.length > 0) {
                    shifts.forEach(s => {
                        console.log(`  - Day: ${s.day}, Time: ${s.time}, Zone: ${s.zone}`);
                    });
                } else {
                    console.log("  - No shifts found.");
                }
            } else {
                console.log(`\nStaff member "${name}" not found.`);
            }
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error("Error:", err);
    }
}

diagnose();
