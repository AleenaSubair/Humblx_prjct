const express = require('express');
const router = express.Router();
const { 
    createOrder, 
    getOrders, 
    updateOrderStatus 
} = require('../controllers/consumableController');
const { protect, admin } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/orders')
    .post(createOrder)
    .get(getOrders);

router.route('/orders/:id/status')
    .put(admin, updateOrderStatus);

module.exports = router;
