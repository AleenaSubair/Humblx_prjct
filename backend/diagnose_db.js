const mongoose = require('mongoose');
require('dotenv').config();

async function diagnose() {
    try {
        console.log("Connecting to:", process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        
        const db = mongoose.connection.useDb('test');
        const collections = await db.db.listCollections().toArray();
        console.log("\nCollections in 'test' database:", collections.map(c => c.name));

        // Check for common collection names
        const namesToCheck = ['servicerequests', 'serviceRequests', 'ServiceRequest', 'ServiceRequests'];
        
        for (const name of namesToCheck) {
            const count = await db.collection(name).countDocuments();
            console.log(`Collection '${name}' count: ${count}`);
            if (count > 0) {
                const sample = await db.collection(name).findOne();
                console.log(`Sample from '${name}':`, JSON.stringify(sample, null, 2));
            }
        }

        process.exit(0);
    } catch (err) {
        console.error("Diagnosis failed:", err);
        process.exit(1);
    }
}

diagnose();
