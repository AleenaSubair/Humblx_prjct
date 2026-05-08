const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const ServiceRequest = require('../models/ServiceRequest');

// GET all service requests (Main Admin)
router.get('/', async (req, res) => {
    try {
        // Use 'test' database where staff app saves requests
        const db = mongoose.connection.useDb('test');
        const ServiceRequestModel = db.model('ServiceRequest', ServiceRequest.schema);
        
        const requests = await ServiceRequestModel.find({}).sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPDATE status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const db = mongoose.connection.useDb('test');
        const ServiceRequestModel = db.model('ServiceRequest', ServiceRequest.schema);
        
        const updated = await ServiceRequestModel.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ASSIGN department (Main Admin)
router.patch('/:id/assign-department', async (req, res) => {
    try {
        const { department } = req.body;
        const db = mongoose.connection.useDb('test');
        const ServiceRequestModel = db.model('ServiceRequest', ServiceRequest.schema);
        
        const updated = await ServiceRequestModel.findByIdAndUpdate(
            req.params.id,
            { 
                department, 
                status: 'dept_assigned',
                assignedAt: new Date()
            },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ASSIGN worker (Dept Admin)
router.patch('/:id/assign-worker', async (req, res) => {
    try {
        const { workerId, workerName } = req.body;
        const db = mongoose.connection.useDb('test');
        const ServiceRequestModel = db.model('ServiceRequest', ServiceRequest.schema);
        
        const updated = await ServiceRequestModel.findByIdAndUpdate(
            req.params.id,
            { 
                assignedWorkerId: workerId,
                assignedWorkerName: workerName,
                status: 'worker_assigned'
            },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
