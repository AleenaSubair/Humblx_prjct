const ChecklistTemplate = require('../models/ChecklistTemplate');
const ChecklistAssignment = require('../models/ChecklistAssignment');


// Get all templates
exports.getTemplates = async (req, res) => {
  try {
    const templates = await ChecklistTemplate.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a template
exports.createTemplate = async (req, res) => {
  const template = new ChecklistTemplate(req.body);
  try {
    const newTemplate = await template.save();
    res.status(201).json(newTemplate);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update a template
exports.updateTemplate = async (req, res) => {
  try {
    const updatedTemplate = await ChecklistTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedTemplate) return res.status(404).json({ message: 'Template not found' });
    res.json(updatedTemplate);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete a template
exports.deleteTemplate = async (req, res) => {
  try {
    const templateId = req.params.id;
    
    // Remove all assignments associated with this template
    await ChecklistAssignment.deleteMany({ templateId: templateId });
    
    // Delete the template itself
    const template = await ChecklistTemplate.findByIdAndDelete(templateId);
    
    if (!template) return res.status(404).json({ message: 'Template not found' });
    res.json({ message: 'Template and associated assignments deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



// Get all assignments
exports.getAssignments = async (req, res) => {
  try {
    const assignments = await ChecklistAssignment.find().populate('templateId').sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a new assignment for a checklist template
exports.createAssignment = async (req, res) => {
  try {
    const assignment = new ChecklistAssignment(req.body);
    const newAssignment = await assignment.save();
    res.status(201).json(newAssignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update assignment status and timestamps
exports.updateAssignment = async (req, res) => {
  try {
    const updates = req.body;
    if (updates.status === 'wip' && !updates.startedAt) {
      updates.startedAt = new Date();
    } else if (updates.status === 'completed' && !updates.completedAt) {
      updates.completedAt = new Date();
    }

    const updatedAssignment = await ChecklistAssignment.findByIdAndUpdate(req.params.id, updates, { new: true }).populate('templateId');
    if (!updatedAssignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(updatedAssignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete an assignment
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await ChecklistAssignment.findByIdAndDelete(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json({ message: 'Assignment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
