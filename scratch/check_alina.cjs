const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkStaff() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const Staff = mongoose.model('Staff', new mongoose.Schema({}, { strict: false }));
        const Shift = mongoose.model('Shift', new mongoose.Schema({}, { strict: false }));

        const staff = await Staff.find({});
        console.log('--- ALL STAFF ---');
        staff.forEach(s => console.log(`Name: ${s.name}, Role: ${s.role}, ID: ${s.staffId || s._id}`));

        const shifts = await Shift.find({});
        console.log('\n--- ALL SHIFTS ---');
        shifts.forEach(s => console.log(`StaffName: ${s.name}, Day: ${s.day}, Time: ${s.time}`));

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkStaff();
