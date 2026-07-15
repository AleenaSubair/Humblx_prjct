const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

async function checkDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const db = mongoose.connection.useDb('humblx');
    
    // List all collections
    const collections = await db.db.listCollections().toArray();
    console.log('\n--- COLLECTIONS in "humblx" DB ---');
    console.log(collections.map(c => c.name).join(', '));

    const email = 'aleenaelsa84@gmail.com';

    // 1. Check Staff collection
    console.log(`\n--- SEARCHING FOR EMAIL: ${email} ---`);
    const Staff = db.model('Staff', new mongoose.Schema({}, { strict: false }), 'staffs'); // 'staffs' is typical
    const staff = await Staff.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (staff) {
      console.log('Found in Staff Collection:', JSON.stringify(staff, null, 2));
    } else {
      console.log('Not found in "staffs" collection. Trying "Staff"...');
      const StaffAlt = db.model('StaffAlt', new mongoose.Schema({}, { strict: false }), 'Staff');
      const staffAlt = await StaffAlt.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
      if (staffAlt) console.log('Found in Staff Collection:', JSON.stringify(staffAlt, null, 2));
    }

    // 2. Search for Shift / Schedule / Roster
    const likelyCollections = ['shifts', 'schedules', 'rosters', 'attendances', 'assignments'];
    for (const collName of likelyCollections) {
      console.log(`\n--- SEARCHING IN: ${collName} ---`);
      const Model = db.model(collName, new mongoose.Schema({}, { strict: false }), collName);
      // Search by email or name or staffId if we found it
      const query = { $or: [{ email: { $regex: new RegExp(`^${email}$`, 'i') } }] };
      if (staff && staff.staffId) query.$or.push({ staffId: staff.staffId });
      if (staff && staff.name) query.$or.push({ staffName: staff.name });
      
      const results = await Model.find(query).limit(5);
      if (results.length > 0) {
        console.log(`Found ${results.length} records in ${collName}:`, JSON.stringify(results, null, 2));
      } else {
        console.log(`No records found in ${collName}.`);
      }
    }

    // 3. Search for any checklist assigned to Ward A
    console.log('\n--- SEARCHING FOR WARD A ASSIGNMENTS ---');
    const ChecklistAssignment = db.model('ChecklistAssignment', new mongoose.Schema({}, { strict: false }), 'checklistassignments');
    const assignments = await ChecklistAssignment.find({ location: { $regex: /Ward A/i } }).limit(5);
    console.log(`Found ${assignments.length} assignments for Ward A:`, JSON.stringify(assignments, null, 2));

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

checkDatabase();
