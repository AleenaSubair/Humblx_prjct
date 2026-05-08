const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
    message: { type: String, required: true },
    type: { type: String, enum: ["rejection", "update", "priority"], default: "rejection" },
    source: { type: String, default: "Housekeeping Manager" },
    targetId: { type: mongoose.Schema.Types.ObjectId }, 
    read: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Notification", NotificationSchema);
