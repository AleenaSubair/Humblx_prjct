const mongoose = require('mongoose');
require('dotenv').config();

const test = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    const db = mongoose.connection.useDb('humblx');
    const Leave = db.model('Leave', new mongoose.Schema({
      staffId: String,
      status: String,
      reason: String
    }, { strict: false }));

    const leaves = await Leave.find({});
    console.log('Leaves count:', leaves.length);
    console.log('Sample leave:', leaves[0]);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

test();
