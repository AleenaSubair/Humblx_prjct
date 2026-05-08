const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkShiftsDetailed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const Shift = mongoose.model('Shift', new mongoose.Schema({}, { strict: false }));

        const shifts = await Shift.find({ name: 'Alina' });
        console.log('--- ALINA SHIFTS ---');
        shifts.forEach(s => {
            console.log(`Day: ${s.day}, Time: ${s.time}, weekStart: ${s.weekStart ? s.weekStart.toISOString() : 'N/A'}`);
        });

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkShiftsDetailed();
