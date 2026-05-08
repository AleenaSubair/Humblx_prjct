const mongoose = require('mongoose');
const ConsumableOrder = require('../models/ConsumableOrder');
const User = require('../models/User'); // Required for cross-DB manual population if needed

// @desc    Create new consumable order
// @route   POST /api/consumables/orders
// @access  Private (Manager/Admin)
exports.createOrder = async (req, res) => {
    try {
        const { items, totalEstimatedCost, notes } = req.body;

        // Only allow admin, manager, or hk_admin to create orders
        const allowedRoles = ['admin', 'manager', 'hk_admin'];
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Not authorized to create orders' });
        }

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'No items in order' });
        }

        const db = mongoose.connection.useDb('test');
        const TestOrder = db.models.ConsumableOrder || db.model('ConsumableOrder', ConsumableOrder.schema);

        const order = await TestOrder.create({
            items,
            totalEstimatedCost,
            notes,
            requester: req.user._id,
            status: 'pending'
        });

        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders
// @route   GET /api/consumables/orders
// @access  Private
exports.getOrders = async (req, res) => {
    try {
        let query = {};
        
        // If not admin or hk_admin, only show their own orders
        if (req.user.role !== 'admin' && req.user.role !== 'hk_admin') {
            query.requester = req.user._id;
        }

        const db = mongoose.connection.useDb('test');
        const TestOrder = db.models.ConsumableOrder || db.model('ConsumableOrder', ConsumableOrder.schema);

        // Map through found orders to populate requester manually since they are in different DBs
        // Usually populate works if models are registered on the same connection even in different DBs
        // But manual population is safer for cross-database scenarios in some mongoose versions
        const orders = await TestOrder.find(query)
            .populate({
                path: 'requester',
                model: User, // Specify the model from the default (humblx) DB
                select: 'name email'
            })
            .populate({
                path: 'approver',
                model: User,
                select: 'name email'
            })
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order status (Approve/Reject/Forward)
// @route   PUT /api/consumables/orders/:id/status
// @access  Private (Admin Only)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'approved', 'rejected', 'forwarded'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const db = mongoose.connection.useDb('test');
        const TestOrder = db.models.ConsumableOrder || db.model('ConsumableOrder', ConsumableOrder.schema);

        const order = await TestOrder.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = status;
        
        // If status is being changed to something other than pending, record the approver
        if (status !== 'pending') {
            order.approver = req.user._id;
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
