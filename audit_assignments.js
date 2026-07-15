require('dotenv').config();
const mongoose = require('mongoose');

async function auditAssignments() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected!');

        const testDb = mongoose.connection.useDb('test');

        const Ticket = testDb.model('Ticket', new mongoose.Schema({}, { strict: false }));
        const tickets = await Ticket.find({});
        console.log(`\n--- All Tickets in "test" database (${tickets.length}) ---`);
        tickets.forEach(t => {
            console.log(`- ID: ${t._id}, Title: ${t.title || t.description}, Dept: ${t.department}, Assigned: ${t.assignedToWorker}, Status: ${t.status}`);
        });

        const ServiceRequest = testDb.model('ServiceRequest', new mongoose.Schema({}, { strict: false }));
        const srs = await ServiceRequest.find({});
        console.log(`\n--- All ServiceRequests in "test" database (${srs.length}) ---`);
        srs.forEach(sr => {
            console.log(`- ID: ${sr._id}, Type: ${sr.type}, Dept: ${sr.department}, Assigned: ${sr.assignedWorkerName}, Status: ${sr.status}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

auditAssignments();
