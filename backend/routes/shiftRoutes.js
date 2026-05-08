const express = require('express');
const router = express.Router();
const shiftController = require('../controllers/shiftController');

router.get('/', shiftController.getShifts);
router.post('/', shiftController.addShifts);
router.delete('/:id', shiftController.deleteShift);

module.exports = router;
