const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const fs = require('fs');
const logFile = fs.openSync('debug_log.txt', 'a');
const log = (msg) => {
    fs.writeSync(logFile, `${new Date().toISOString()} - ${msg}\n`);
    console.log(msg);
};

log("Server Script Loaded");

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// MongoDB connections
const connectDB = async () => {
    try {
        console.log("Connecting to humblx database...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected Successfully to humblx");
    } catch (err) {
        console.error("MongoDB connection error (humblx):", err);
    }
};

connectDB();

// Routes
const staffRoutes = require("./routes/staffRoutes");
const authRoutes = require("./routes/authRoutes");
const shiftRoutes = require("./routes/shiftRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const assetRoutes = require("./routes/assetRoutes");
const serviceRequestRoutes = require("./routes/serviceRequestRoutes");
app.use("/api/auth", authRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/shifts", shiftRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/service-requests", serviceRequestRoutes);
app.use('/api/checklists', require('./routes/checklistRoutes'));
app.use('/api/consumables', require('./routes/consumableRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
console.log("Routes registered");

// Start shift auto-status
const { startShiftStatusJob } = require("./jobs/shiftStatusJob");
startShiftStatusJob();

// Test route
app.get("/api/audit-db", async (req, res) => {
    try {
        const db = mongoose.connection.useDb('test');
        const collections = await db.listCollections();
        let report = {};
        for(let col of collections) {
            const count = await db.collection(col.name).countDocuments();
            report[col.name] = { count };
            if (count > 0) {
                report[col.name].sample = await db.collection(col.name).findOne();
            }
        }
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/api/verify", (req, res) => {
    res.json({ message: "Verification success", timestamp: Date.now() });
});

app.get("/", (req, res) => {
    res.send("Backend Running");
});
