const mongoose = require('mongoose');
const Ticket = require('../models/tickets');

// Helper to map DB status to Frontend status
const mapStatusToFrontend = (dbStatus) => {
  const statusMap = {
    'Open': 'reported',
    'reported': 'reported',
    'In Progress': 'wip',
    'wip': 'wip',
    'Resolved': 'verified',
    'verified': 'verified',
    'dept_assigned': 'dept_assigned',
    'worker_assigned': 'worker_assigned'
  };
  return statusMap[dbStatus] || 'reported';
};

//to extract details from description
const smartTriage = (description = "") => {
  const desc = description.toLowerCase();
  let triage = {
    targetRole: 'General Cleaner',
    room: 'General Area',
    zone: 'General Hospital'
  };

  //  Determine Room/Zone & Initial Role
  if (desc.includes('ot') || desc.includes('operating')) {
    triage.room = 'OT';
    triage.zone = 'Operating Theater';
    triage.targetRole = 'OT Cleaner';
  } else if (desc.includes('icu') || desc.includes('intensive')) {
    triage.room = 'ICU';
    triage.zone = 'ICU Department';
    triage.targetRole = 'ICU Cleaner';
  } else if (desc.includes('ward a')) {
    triage.room = 'Ward A';
    triage.zone = 'Ward A';
    triage.targetRole = 'Ward Cleaner';
  } else if (desc.includes('ward b')) {
    triage.room = 'Ward B';
    triage.zone = 'Ward B';
    triage.targetRole = 'Ward Cleaner';
  } else if (desc.includes('emergency') || desc.includes('er ')) {
    triage.room = 'ER';
    triage.zone = 'Emergency';
    triage.targetRole = 'Ward Cleaner';
  } else if (desc.includes('nursing room')) {
    triage.room = 'Nursing Room';
    triage.zone = 'Nursing Room';
    triage.targetRole = 'Ward Cleaner';
  } else if (desc.includes('opd')) {
    triage.room = 'OPD';
    triage.zone = 'OPD';
    triage.targetRole = 'General Cleaner';
  } else if (desc.includes('pharmacy')) {
    triage.room = 'Pharmacy';
    triage.zone = 'Pharmacy';
    triage.targetRole = 'General Cleaner';
  } else if (desc.includes('labor room')) {
    triage.room = 'Labor Room';
    triage.zone = 'Labor Room';
    triage.targetRole = 'OT Cleaner';
  }

  //  Specific Keyword Role Overrides
  if (desc.includes('washroom') || desc.includes('toilet') || desc.includes('restroom')) {
    triage.targetRole = 'Washroom Attendant';
  } else if (desc.includes('waste') || desc.includes('garbage') || desc.includes('trash')) {
    triage.targetRole = 'Waste Handler';
  } else if (desc.includes('linen') || desc.includes('bedding') || desc.includes('laundry')) {
    triage.targetRole = 'Linen Attendant';
  }

  //  Floor detection (keep existing)
  if (desc.includes('1st floor')) triage.zone += ' (1st Floor)';
  if (desc.includes('2nd floor')) triage.zone += ' (2nd Floor)';

  return triage;
};

// Helper to map Frontend status to DB status 
const mapStatusToDB = (frontendStatus) => {
  const statusMap = {
    'reported': 'Open',
    'wip': 'In Progress',
    'verified': 'Resolved',
    'dept_assigned': 'dept_assigned',
    'worker_assigned': 'worker_assigned'
  };
  return statusMap[frontendStatus] || frontendStatus;
};

// Get all tickets for Housekeeping
exports.getTickets = async (req, res) => {
  try {
    const TestTicket = mongoose.connection.useDb('test').model('Ticket', Ticket.schema);
    const rawTickets = await TestTicket.find({ department: { $regex: /housekeeping/i } }).sort({ createdAt: -1 });
    
    const tickets = rawTickets.map(t => {
      const triage = smartTriage(t.description || t.title);
      
      return {
        id: t._id.toString(), // Use MongoDB _id as the primary ID
        title: t.description || t.title || 'Generated Ticket',
        room: t.room || triage.room,
        zone: t.zone || triage.zone,
        targetRole: t.targetRole || triage.targetRole,
        priority: (t.priority || 'high').toLowerCase(),
        assignedToDeptHead: t.assignedToDeptHead || 'Unassigned',
        assignedToWorker: t.assignedToWorker || 'Unassigned',
        time: t.createdAt ? new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
        status: mapStatusToFrontend(t.status),
        department: 'Housekeeping',
        lastActionBy: t.lastActionBy || null
      };
    });

    console.log(`Sending ${tickets.length} tickets to frontend`);
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update ticket status or assignment
exports.updateTicket = async (req, res) => {
  try {
    const TestTicket = mongoose.connection.useDb('test').model('Ticket', Ticket.schema);
    console.log(`Updating ticket ${req.params.id} with:`, req.body);
    
    // Crucial: Use _id for Atlas documents
    const updatedTicket = await TestTicket.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    if (!updatedTicket) {
      console.log(`Ticket ${req.params.id} NOT FOUND for update`);
      return res.status(404).json({ message: 'Ticket not found' });
    }
    
    console.log(`Ticket ${req.params.id} successfully updated to status: ${updatedTicket.status}`);
    res.json(updatedTicket);
  } catch (err) {
    console.error(`Error updating ticket ${req.params.id}:`, err);
    res.status(400).json({ message: err.message });
  }
};



exports.deleteTicket = async (req, res) => {
  const { reason = 'No reason provided' } = req.body;
  
  try {
    const db = mongoose.connection.useDb('test');
    const TestTicket = db.model('Ticket', Ticket.schema);
    const Notification = require('../models/Notification'); 
    
  
    const ticket = await TestTicket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    
    if (ticket.responseId) {
      console.log(`Syncing rejection for response ${ticket.responseId} with reason: ${reason}`);
      
   
      await db.collection('responses').updateOne(
        { _id: ticket.responseId },
        { 
          $set: { 
            department: 'Unassigned',
            rejectionReason: reason,
            rejectedBy: 'Housekeeping'
          } 
        }
      );

      // notification  Admin 
      const TestNotification = db.model('Notification', require('../models/Notification').schema);
      const notification = new TestNotification({
        message: `Housekeeping rejected ticket: "${ticket.description || ticket.title}". Reason: ${reason}`,
        type: 'rejection',
        targetId: ticket.responseId
      });
      await notification.save();
    }

    // 4. Finally, delete the ticket from the housekeeping board
    await TestTicket.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Ticket rejected and admin notified' });
  } catch (err) {
    console.error('Error in deleteTicket sync:', err);
    res.status(500).json({ message: err.message });
  }
};

// Create a new ticket
exports.createTicket = async (req, res) => {
  try {
    const TestTicket = mongoose.connection.useDb('test').model('Ticket', Ticket.schema);
    const ticket = new TestTicket(req.body);
    const newTicket = await ticket.save();
    res.status(201).json(newTicket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
