const express = require('express');
const router = express.Router();
const checklistController = require('../controllers/checklistController');

// Template routes
router.get('/templates', checklistController.getTemplates);
router.post('/templates', checklistController.createTemplate);
router.put('/templates/:id', checklistController.updateTemplate);
router.delete('/templates/:id', checklistController.deleteTemplate);

// Assignment routes
router.get('/assignments', checklistController.getAssignments);
router.post('/assignments', checklistController.createAssignment);
router.put('/assignments/:id', checklistController.updateAssignment);
router.delete('/assignments/:id', checklistController.deleteAssignment);

module.exports = router;
