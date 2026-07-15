const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

async function deepSearch() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const db = mongoose.connection.useDb('humblx');
    const email = 'aleenaelsa84@gmail.com';
    const name = 'Alina';
    const staffId = 'STF-1001';

    const collections = ['rosters', 'shifts', 'schedules', 'assignments', 'staffs', 'tickets'];
    
    for (const collName of collections) {
      console.log(`\n--- SEARCHING IN: ${collName} ---`);
      const Model = db.model(collName, new mongoose.Schema({}, { strict: false }), collName);
      
      const query = {
        $or: [
          { email: { $regex: new RegExp(`^${email}$`, 'i') } },
          { name: { $regex: new RegExp(`^${name}$`, 'i') } },
          { staffName: { $regex: new RegExp(`^${name}$`, 'i') } },
          { workerName: { $regex: new RegExp(`^${name}$`, 'i') } },
          { staffId: { $regex: new RegExp(`^${staffId}$`, 'i') } },
          { workerId: { $regex: new RegExp(`^${staffId}$`, 'i') } }
        ]
      };

      const results = await Model.find(query).limit(3);
      if (results.length > 0) {
        console.log(`Found ${results.length} record(s) in "${collName}":`);
        console.log(JSON.stringify(results, null, 2));
      } else {
        console.log(`No records found in "${collName}" with that criteria.`);
      }
    }

  } catch (err) {
    console.error('Error during deep search:', err);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

deepSearch();
