const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

async function findWardA() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const db = mongoose.connection.useDb('humblx');
    const collections = ['rosters', 'shifts', 'schedules', 'assignments', 'staffs'];
    
    for (const collName of collections) {
      console.log(`\n--- SEARCHING FOR "Ward A" IN: ${collName} ---`);
      const Model = db.model('Find'+collName, new mongoose.Schema({}, { strict: false }), collName);
      
      // Search for any field that contains "Ward A"
      const result = await Model.findOne({
        $or: [
          { location: { $regex: /Ward A/i } },
          { ward: { $regex: /Ward A/i } },
          { floor: { $regex: /Ward A/i } },
          { name: { $regex: /Ward A/i } },
          { title: { $regex: /Ward A/i } }
        ]
      });

      if (result) {
        console.log(`FOUND a "Ward A" record in "${collName}":`);
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`No direct match found in "${collName}". Searching all string fields...`);
        // More aggressive: find any document and check all its fields
        const sample = await Model.find({}).limit(50);
        for (const doc of sample) {
          const docStr = JSON.stringify(doc);
          if (docStr.includes('Ward A')) {
            console.log(`FOUND "Ward A" inside a document in "${collName}":`);
            console.log(JSON.stringify(doc, null, 2));
            break;
          }
        }
      }
    }

  } catch (err) {
    console.error('Error during Ward A search:', err);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

findWardA();
