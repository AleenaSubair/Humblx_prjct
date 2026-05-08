const mongoose = require("mongoose");

const TicketSchema = new mongoose.Schema({
    responseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Response' },
    formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form' },
    department: { type: String, required: true },
    status: {
        type: String,
        enum: ["Open", "In Progress", "Resolved", "reported", "dept_assigned", "worker_assigned", "wip", "verified"],
        default: "Open"
    },
    priority: {
        type: String,
        enum: ["Low", "Medium", "High", "Critical", "low", "medium", "high", "critical"],
        default: "High"
    },
    description: { type: String, required: true },
    title: { type: String },
    room: { type: String },
    zone: { type: String },
    targetRole: { type: String },
    assignedToDeptHead: { type: String },
    assignedToWorker: { type: String },
    lastActionBy: { type: String }
}, { timestamps: true });

const TicketModel = mongoose.model("Ticket", TicketSchema);

module.exports = TicketModel;