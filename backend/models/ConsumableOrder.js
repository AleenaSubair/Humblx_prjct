const mongoose = require('mongoose');

const consumableOrderSchema = new mongoose.Schema({
    items: [{
        consumableId: {
            type: String,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        }
    }],
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'forwarded'],
        default: 'pending'
    },
    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    approver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    totalEstimatedCost: {
        type: Number,
        default: 0
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

const ConsumableOrder = mongoose.model('ConsumableOrder', consumableOrderSchema);
module.exports = ConsumableOrder;
