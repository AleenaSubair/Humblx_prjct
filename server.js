require('dotenv').config({ override: true });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const User = require('./models/User');
const Leave = require('./models/Leave');
const ServiceRequest = require('./models/ServiceRequest');

const app = express();
app.use(express.json());
app.use(cors());

// Global Request Logger
app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.url}`);
  next();
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/staffapp')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// Nodemailer Transporter (Explicit Gmail SSL with Trim)
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: (process.env.EMAIL_USER || '').trim(),
    pass: (process.env.EMAIL_PASS || '').trim()
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify connection configuration
transporter.verify(function (error, success) {
  if (error) {
    console.log('SMTP STATUS: ❌ Offline (Check EMAIL_PASS in .env)');
    console.log('Error Details:', error.message);
  } else {
    console.log('SMTP STATUS: ✅ Online (Ready to send emails)');
  }
});

// Helper: Generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// =======================
// ROUTES
// =======================

// 1. REGISTER: Create account & send OTP
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, password, department } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user && user.isVerified) {
      return res.status(400).json({ message: 'User already exists and is verified.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    if (user) {
      // User exists but not verified, update their info
      user.fullName = fullName;
      user.password = hashedPassword;
      user.department = department;
      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();
    } else {
      // Create new unverified user
      user = new User({
        fullName,
        email,
        password: hashedPassword,
        department,
        otp,
        otpExpires
      });
      await user.save();
    }

    // For Testing: Print OTP to terminal
    console.log('-----------------------------------');
    console.log(`NEW USER REGISTRATION: ${email}`);
    console.log(`VERIFICATION CODE (OTP): ${otp}`);
    console.log('-----------------------------------');

    // FOR TESTING: Print OTP to terminal so you can verify without real email setup
    console.log('-----------------------------------');
    console.log(`NEW REGISTRATION: ${email}`);
    console.log(`VERIFICATION CODE: ${otp}`);
    console.log('-----------------------------------');

    // Send Email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify your Staff Account',
      text: `Your verification code is: ${otp}. It expires in 10 minutes.`
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('Email error: ', error);
        return res.status(500).json({ message: 'Error sending email' });
      } else {
        res.status(200).json({ message: 'OTP sent to email', email });
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 2. VERIFY OTP: Activate account
app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });

    if (user.isVerified) return res.status(400).json({ message: 'User already verified' });

    if (user.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    // Mark as verified
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Account verified successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 3. LOGIN: Verify credentials and check if verified
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    if (!user.isVerified) return res.status(400).json({ message: 'Please verify your email first' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    res.status(200).json({ 
      message: 'Login successful',
      user: {
        fullName: user.fullName,
        email: user.email,
        department: user.department,
        staffId: user.staffId // Added staffId
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 4. FORGOT PASSWORD: Send OTP to email
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) {
      // Generic response to avoid email enumeration
      return res.status(200).json({ message: 'If this email exists, an OTP has been sent.' });
    }

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.resetOtp = otp;
    user.resetOtpExpires = otpExpires;
    await user.save();

    console.log('-----------------------------------');
    console.log(`PASSWORD RESET REQUEST: ${email}`);
    console.log(`RESET OTP: ${otp}`);
    console.log('-----------------------------------');

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset Code – Staff App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
          <h2 style="color: #1a7a5e;">Password Reset Request</h2>
          <p>We received a request to reset your password. Use the code below:</p>
          <div style="background:#f0faf6; border-left:4px solid #1a7a5e; padding:20px; border-radius:8px; margin:16px 0; text-align:center;">
            <span style="font-size:36px; font-weight:bold; letter-spacing:8px; color:#1a7a5e;">${otp}</span>
          </div>
          <p>This code expires in <strong>10 minutes</strong>.</p>
          <p style="color:#888;">If you did not request this, please ignore this email. Your password will not change.</p>
        </div>
      `
    };

    transporter.sendMail(mailOptions, (error) => {
      if (error) {
        console.error('Email error:', error);
        // Still return success to avoid leaking info, but log the error
      }
    });

    res.status(200).json({ message: 'If this email exists, an OTP has been sent.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 5. RESET PASSWORD: Validate OTP & set new password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid request' });

    if (!user.resetOtp || user.resetOtp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (!user.resetOtpExpires || user.resetOtpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    // Hash and save new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successfully. Please log in with your new password.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 6. ADMIN CREATE STAFF: Admin adds a staff member → auto email credentials
// Called by Housekeeping Admin Panel when a new staff is added
app.post('/api/auth/create-staff', async (req, res) => {
  try {
    const { fullName, email, department, staffId } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });

    // Generate a temporary password
    const tempPassword = Math.random().toString(36).slice(-8) + '@1';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    if (user) {
      console.log(`SYNC: Updating credentials for existing user ${email}...`);
      user.password = hashedPassword;
      user.isVerified = true;
      if (staffId) user.staffId = staffId;
      if (fullName) user.fullName = fullName;
      if (department) user.department = department;
    } else {
      console.log(`CREATE: Registering new staff member ${email}...`);
      // Create new staff
      user = new User({
        fullName,
        email,
        staffId,
        password: hashedPassword,
        department,
        isVerified: true
      });
    }

    await user.save();

    console.log('-----------------------------------');
    console.log(`ADMIN SYNC COMPLETED: ${email}`);
    console.log(`ACCESS PASSWORD: ${tempPassword}`);
    console.log('-----------------------------------');

    // Send welcome email with credentials
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Staff App Account is Ready!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #1a7a5e;">Welcome to the Staff App, ${fullName}!</h2>
          <p>Your account has been created by the Housekeeping Admin. Here are your login credentials:</p>
          <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Temporary Password:</strong> <span style="font-size: 18px; color: #1a7a5e; font-weight: bold;">${tempPassword}</span></p>
          </div>
          <p>Please log in and change your password after your first login.</p>
          <p style="color: #888;">Department: ${department}</p>
        </div>
      `
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('Email error: ', error);
        // Still return success since the account was created
        return res.status(200).json({ 
          message: 'Staff account created. Email sending failed — check your EMAIL config in .env.',
          tempPassword // Return temp password so admin can share manually
        });
      }
      res.status(200).json({ message: `Staff account created and credentials emailed to ${email}.` });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// TICKET SYNC ROUTES
// =======================

// 5. GET TICKETS: Fetch tickets & assigned Service Requests for a staff member
app.get('/api/tickets', async (req, res) => {
  try {
    const { workerName } = req.query;
    
    const db = mongoose.connection.useDb('test');
    const Ticket = db.model('Ticket', new mongoose.Schema({}, { strict: false }));
    const ServiceRequest = db.model('ServiceRequest', require('./models/ServiceRequest').schema);
    
    let ticketQuery = {};
    let srQuery = {};

    if (workerName) {
      // If worker name is provided, show their assignments specifically
      ticketQuery.assignedToWorker = { $regex: new RegExp(`^${workerName}$`, 'i') };
      srQuery.assignedWorkerName = { $regex: new RegExp(`^${workerName}$`, 'i') };
    } else {
      // Otherwise fallback to general housekeeping tickets
      ticketQuery.department = { $regex: /housekeeping/i };
      srQuery.department = { $regex: /housekeeping/i };
    }

    // Fetch both in parallel
    const [tickets, serviceRequests] = await Promise.all([
      Ticket.find(ticketQuery),
      ServiceRequest.find(srQuery)
    ]);
    
    // Map Tickets
    const mappedTickets = tickets.map(t => {
      let appStatus = t.status || 'pending';
      if (['verified', 'resolved'].includes(appStatus.toLowerCase())) appStatus = 'completed';
      else if (['wip', 'in progress', 'worker_assigned', 'dept_assigned'].includes(appStatus.toLowerCase())) appStatus = 'in-progress';

      return {
        _id: t._id,
        department: t.department || 'Housekeeping',
        status: appStatus,
        assignedTo: t.assignedToWorker || 'Unassigned',
        priority: t.priority || 'medium',
        description: t.description || t.title || 'No description',
        createdAt: t.createdAt || new Date(),
        source: 'ticket'
      };
    });

    // Map Service Requests
    const mappedSRs = serviceRequests.map(sr => {
      let appStatus = sr.status || 'pending';
      if (appStatus === 'completed') appStatus = 'completed';
      else if (['worker_assigned', 'in_progress', 'dept_assigned'].includes(appStatus)) appStatus = 'in-progress';

      return {
        _id: sr._id,
        department: sr.department || 'Housekeeping',
        status: appStatus,
        assignedTo: sr.assignedWorkerName || 'Unassigned',
        priority: sr.priority || 'medium',
        description: `[SR] ${sr.type}: ${sr.details}`,
        createdAt: sr.createdAt || new Date(),
        source: 'service_request'
      };
    });

    // Combine and sort
    const allAssignments = [...mappedTickets, ...mappedSRs].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    res.json(allAssignments);
  } catch (error) {
    console.error('Error fetching tickets/SRs:', error);
    res.status(500).json({ message: 'Server error fetching assignments' });
  }
});

// 6. UPDATE TICKET/SR STATUS
app.patch('/api/tickets/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    let { status } = req.body;
    
    // Map Staff App status back to Admin Panel DB status
    let dbStatus = status;
    if (status.toLowerCase() === 'completed') {
      dbStatus = 'verified'; // For Tickets
    } else if (status.toLowerCase() === 'in-progress') {
      dbStatus = 'wip'; // For Tickets
    }

    const db = mongoose.connection.useDb('test');
    const Ticket = db.model('Ticket', new mongoose.Schema({}, { strict: false }));
    const ServiceRequest = db.model('ServiceRequest', require('./models/ServiceRequest').schema);

    // Try updating Ticket first
    let updated = await Ticket.findByIdAndUpdate(
      id,
      { $set: { status: dbStatus, lastActionBy: 'Staff App' } },
      { new: true }
    );

    if (!updated) {
      // Try updating ServiceRequest
      // For ServiceRequest, 'completed' is 'completed'
      let srStatus = status.toLowerCase() === 'completed' ? 'completed' : 'in_progress';
      
      updated = await ServiceRequest.findByIdAndUpdate(
        id,
        { $set: { status: srStatus } },
        { new: true }
      );
    }

    if (updated && status.toLowerCase() === 'completed') {
      try {
        const humblxDb = mongoose.connection.useDb('humblx');
        const Asset = humblxDb.model('Asset', new mongoose.Schema({
          name: String,
          quantity: Number
        }, { strict: false }));

        // Automatic Reduction: Every completed task reduces 'Gloves' by 1
        // In a real system, you'd match the task type to specific assets
        const result = await Asset.findOneAndUpdate(
          { name: { $regex: /gloves/i } }, 
          { $inc: { quantity: -1 } },
          { new: true }
        );
        
        if (result) {
          console.log(`[INVENTORY] Auto-reduced Gloves. New Quantity: ${result.quantity}`);
        }
      } catch (invErr) {
        console.error('Inventory auto-reduction failed:', invErr.message);
      }
    }

    res.json(updated);
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ message: 'Server error updating status' });
  }
});

// =======================
// CHECKLIST SYNC ROUTES
// =======================

// 7. GET CHECKLISTS (Location-based)
app.get('/api/checklists', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    console.log(`[DEBUG] Fetching checklists for email: ${email}`);

    const db = mongoose.connection.useDb('humblx');
    
    // --- START DIAGNOSTIC DUMP ---
    try {
      const collections = await db.db.listCollections().toArray();
      console.log('\n--- AVAILABLE COLLECTIONS in "humblx" ---');
      console.log(collections.map(c => c.name).join(', '));

      const allS = await db.model('Staff', new mongoose.Schema({}, { strict: false })).find({}).limit(10);
      console.log('--- STAFF DATA SAMPLE ---');
      allS.forEach(s => console.log(`E: ${s.email} | N: ${s.name} | L: ${s.location} | ID: ${s.staffId}`));
      
      const allA = await db.model('ChecklistAssignment', new mongoose.Schema({}, { strict: false })).find({}).limit(10);
      console.log('--- ASSIGNMENT DATA SAMPLE ---');
      allA.forEach(a => console.log(`Loc: ${a.location} | STF: ${a.staffId} | Title: ${a.title}`));
    } catch (dErr) { console.log('Diagnostic error:', dErr.message); }
    // --- END DIAGNOSTIC DUMP ---

    // 1. Find the staff member to get their current location
    const Staff = db.models.Staff || db.model('Staff', new mongoose.Schema({}, { strict: false }));
    let staff = await Staff.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    
    // Fallback: If email doesn't match, find the User in Staff App DB to get their full name, then search Staff DB by name
    if (!staff) {
      console.log(`[DEBUG] Email lookup failed for ${email}. Trying name-based fallback...`);
      const User = mongoose.connection.useDb('humblx_staff').model('User', new mongoose.Schema({}, { strict: false }));
      const user = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
      
      if (user) {
        console.log(`[DEBUG] Found User in Staff App: ${user.fullName}. Searching Staff DB by name...`);
        staff = await Staff.findOne({ name: { $regex: new RegExp(`^${user.fullName}$`, 'i') } });
      }
    }

    if (!staff) {
      console.log(`[DEBUG] Staff NOT FOUND after both email and name lookup for: ${email}`);
      return res.status(404).json({ message: 'Staff member not found in primary system' });
    }

    // --- NEW: SHIFT SYNC LOGIC ---
    // If location is Unassigned, look in Shift/Roster collections
    if (!staff.location || staff.location.toLowerCase() === 'unassigned') {
      console.log(`[DEBUG] ${staff.name} is "Unassigned". Searching for shift in other collections...`);
      
      // 1. Try today's specific shift (using the schema from the user)
      try {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = days[new Date().getDay()];
        console.log(`[DEBUG] Checking "shifts" collection for staffId: ${staff.staffId} on day: ${today}`);
        
        const ShiftModel = db.models.Shift || db.model('Shift', new mongoose.Schema({}, { strict: false }), 'shifts');
        const currentShift = await ShiftModel.findOne({ staffId: staff.staffId, day: today }).sort({ createdAt: -1 });

        if (currentShift && currentShift.zone) {
          console.log(`[DEBUG] Found matching shift for ${today} in Zone: ${currentShift.zone}`);
          staff.location = currentShift.zone;
        }
      } catch (shErr) {
        console.log(`[DEBUG] Specific shift search error: ${shErr.message}`);
      }

      // 2. Fallback: Broad search across other collections if still unassigned
      if (!staff.location || staff.location.toLowerCase() === 'unassigned') {
        const shiftCollections = ['rosters', 'schedules', 'assignments'];
        for (const collName of shiftCollections) {
          try {
            const Model = db.models[collName] || db.model(collName, new mongoose.Schema({}, { strict: false }), collName);
            const shift = await Model.findOne({ 
              $or: [
                { email: { $regex: new RegExp(`^${email}$`, 'i') } },
                { staffId: staff.staffId },
                { name: staff.name }
              ]
            }).sort({ createdAt: -1 });

            if (shift && (shift.location || shift.ward || shift.assignedWard || shift.zone)) {
              const foundLoc = shift.location || shift.ward || shift.assignedWard || shift.zone;
              console.log(`[DEBUG] Found shift in fallback collection "${collName}" with location: ${foundLoc}`);
              staff.location = foundLoc;
              break; 
            }
          } catch (sErr) { 
            console.log(`[DEBUG] Skip collection ${collName}: ${sErr.message}`); 
          }
        }
      }
    }
    // --- END SHIFT SYNC LOGIC ---

    // 2. Find assignments matching staffId OR location OR "All"/"Global"
    const templateSchema = new mongoose.Schema({
      title: String,
      items: [String]
    }, { strict: false });
    
    const assignmentSchema = new mongoose.Schema({
      templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChecklistTemplate' },
      responses: [{ itemText: String, isChecked: Boolean }]
    }, { strict: false });

    // Ensure models are only defined once or retrieved
    const ChecklistTemplate = db.models.ChecklistTemplate || db.model('ChecklistTemplate', templateSchema);
    const ChecklistAssignment = db.models.ChecklistAssignment || db.model('ChecklistAssignment', assignmentSchema);
    
    // 1. Get location and staffId safely from the staff object
    const staffLocation = staff.location || '';
    const staffId = staff.staffId || '';

    // 2. Create flexible location variants (e.g., "Ward B" and "B")
    const locationVariants = [staffLocation];
    if (staffLocation) {
        const locLower = staffLocation.toLowerCase();
        if (locLower.includes('ward')) {
            locationVariants.push(locLower.replace('ward', '').trim());
        } else {
            locationVariants.push(`Ward ${staffLocation}`);
        }
    }

    console.log(`[DEBUG] Searching for assignments for ${staff.name} at: ${locationVariants} (ID: ${staffId})`);

    const assignments = await ChecklistAssignment.find({
      $or: [
        { staffId: staffId },
        { staffId: { $regex: /all/i } },
        { location: { $in: locationVariants.map(v => new RegExp(`^${v}$`, 'i')) } },
        { location: { $regex: /all/i } },
        { location: { $regex: /global/i } }
      ]
    }).populate({ path: 'templateId', strictPopulate: false }).sort({ createdAt: -1 });

    console.log(`[DEBUG] Found ${assignments.length} potential assignments.`);

    // 3. Map to flattened items
    let flattenedItems = [];
    for (const assignment of assignments) {
      console.log(`[DEBUG] Inspecting assignment: ID=${assignment._id}, Location=${assignment.location}, StaffId=${assignment.staffId}`);
      
      // If responses is empty, try to populate from template items
      let responses = (assignment.responses && assignment.responses.length > 0) ? assignment.responses : [];
      
      if (responses.length === 0) {
        if (assignment.templateId && Array.isArray(assignment.templateId.items)) {
          console.log(`[DEBUG] Auto-populating ${assignment.templateId.items.length} items from Template: "${assignment.templateId.title}"`);
          responses = assignment.templateId.items.map(itemText => ({
            itemText: itemText,
            isChecked: false
          }));
          
          // Save back to DB so progress is saved in this assignment
          await ChecklistAssignment.findByIdAndUpdate(assignment._id, { $set: { responses: responses } });
        } else {
          console.log(`[DEBUG] Assignment ${assignment._id} has no responses and template population failed (items not found or templateId not object).`);
          console.log(`[DEBUG] templateId value:`, assignment.templateId);
        }
      }

      responses.forEach((resp, index) => {
        flattenedItems.push({
          _id: `${assignment._id}_${index}`,
          assignmentId: assignment._id,
          itemIndex: index,
          item: resp.itemText,
          isCompleted: resp.isChecked || false,
          staffId: assignment.staffId,
          date: assignment.createdAt || new Date()
        });
      });
    }

    console.log(`[DEBUG] Returning ${flattenedItems.length} flattened items`);
    res.json(flattenedItems);
  } catch (error) {
    console.error('[ERROR] Checklist Fetch Error:', error);
    res.status(500).json({ message: 'Server error fetching checklists' });
  }
});

// 8. UPDATE CHECKLIST ITEM STATUS
app.patch('/api/checklists/:id', async (req, res) => {
  try {
    const compositeId = req.params.id; // e.g., "assignmentId_index"
    const { isCompleted } = req.body;
    
    const parts = compositeId.split('_');
    const assignmentId = parts[0];
    const itemIndex = parseInt(parts[1]);

    const db = mongoose.connection.useDb('humblx');
    const ChecklistAssignment = db.model('ChecklistAssignment', new mongoose.Schema({}, { strict: false }));

    const assignment = await ChecklistAssignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    // Update the specific item in the responses array
    const updatePath = `responses.${itemIndex}.isChecked`;
    const updateTimePath = `responses.${itemIndex}.timestamp`;
    
    await ChecklistAssignment.findByIdAndUpdate(assignmentId, {
      $set: { 
        [updatePath]: isCompleted,
        [updateTimePath]: new Date(),
        status: 'wip' // Mark as work-in-progress if any item is touched
      }
    });

    res.json({ message: 'Item updated successfully' });
  } catch (error) {
    console.error('Error updating checklist:', error);
    res.status(500).json({ message: 'Server error updating checklist' });
  }
});

// 9. GET TODAY'S SHIFT
app.get('/api/shifts/today', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const db = mongoose.connection.useDb('humblx');
    const Staff = db.models.Staff || db.model('Staff', new mongoose.Schema({}, { strict: false }));
    const Shift = db.models.Shift || db.model('Shift', new mongoose.Schema({}, { strict: false }));

    // 1. Find staff member
    const staff = await Staff.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    // 2. Get current day name (Mon, Tue, etc.)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = days[new Date().getDay()];

    // 3. Find shift for today
    const shift = await Shift.findOne({ 
      staffId: staff.staffId, 
      day: today 
    }).sort({ createdAt: -1 });

    if (!shift) {
      return res.status(200).json(null); // Return null if no shift assigned
    }

    res.json({
      time: shift.time,
      zone: shift.zone,
      type: shift.type || 'Assignment',
      subRole: shift.subRole,
      day: shift.day
    });

  } catch (error) {
    console.error('Error fetching today\'s shift:', error);
    res.status(500).json({ message: 'Server error fetching shift' });
  }
});

// =======================
// LEAVE APPLICATION ROUTES
// =======================

// 10. APPLY FOR LEAVE
app.post('/api/leaves', async (req, res) => {
  try {
    const { staffId, startDate, endDate, reason } = req.body;
    
    // We connect to 'humblx' DB where Admin panel reads from
    const db = mongoose.connection.useDb('humblx');
    const LeaveModel = db.model('Leave', Leave.schema);

    // Optional: Try to find user info to enrich the leave record
    const staffDb = mongoose.connection.useDb('humblx');
    const Staff = staffDb.models.Staff || staffDb.model('Staff', new mongoose.Schema({}, { strict: false }));
    const staffMember = await Staff.findOne({ staffId });

    const newLeave = new LeaveModel({
      staffId,
      email: staffMember ? staffMember.email : undefined,
      fullName: staffMember ? staffMember.name : undefined,
      startDate,
      endDate,
      reason,
      status: 'Pending'
    });

    await newLeave.save();
    
    console.log(`[LEAVE] New application from Staff ID: ${staffId}`);
    res.status(201).json({ message: 'Leave application submitted successfully', leave: newLeave });
  } catch (error) {
    console.error('Error applying for leave:', error);
    res.status(500).json({ message: 'Server error submitting leave application' });
  }
});

// 11. GET LEAVE STATUS
app.get('/api/leaves/:staffId', async (req, res) => {
  try {
    const { staffId } = req.params;
    const db = mongoose.connection.useDb('humblx');
    const LeaveModel = db.model('Leave', Leave.schema);

    const leaves = await LeaveModel.find({ staffId }).sort({ appliedAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error('Error fetching leaves:', error);
    res.status(500).json({ message: 'Server error fetching leave status' });
  }
});

// 12. GET ALL LEAVES (Admin Panel)
app.get('/api/leaves', async (req, res) => {
  try {
    const db = mongoose.connection.useDb('humblx');
    const LeaveModel = db.model('Leave', Leave.schema);

    const { status } = req.query;
    let query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    const leaves = await LeaveModel.find(query).sort({ appliedAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error('Error fetching all leaves:', error);
    res.status(500).json({ message: 'Server error fetching leaves' });
  }
});

// 13. UPDATE LEAVE STATUS (Admin Approve/Reject)
app.patch('/api/leaves/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const db = mongoose.connection.useDb('humblx');
    const LeaveModel = db.model('Leave', Leave.schema);

    const updatedLeave = await LeaveModel.findByIdAndUpdate(
      id,
      { 
        $set: { 
          status, 
          adminNote: adminNote || '',
          reviewedAt: new Date() 
        } 
      },
      { new: true }
    );

    if (!updatedLeave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    console.log(`[LEAVE] ${status}: Leave ID ${id} for Staff ${updatedLeave.staffId}`);
    res.json({ message: `Leave ${status.toLowerCase()} successfully`, leave: updatedLeave });
  } catch (error) {
    console.error('Error updating leave status:', error);
    res.status(500).json({ message: 'Server error updating leave status' });
  }
});

// 14. CREATE SERVICE REQUEST (Sent to Main Admin Panel)
app.post('/api/service-requests', async (req, res) => {
  try {
    const { staffId, type, details } = req.body;
    
    // Connect to the MAIN Admin database ('test')
    const db = mongoose.connection.useDb('test');
    
    // Use the ServiceRequest model on the main admin database connection
    const ServiceRequestModel = db.model('ServiceRequest', ServiceRequest.schema);

    // Try to find staff name from User model in local DB
    const user = await User.findOne({ staffId });

    const newRequest = new ServiceRequestModel({
      staffId: staffId,
      staffName: user ? user.fullName : 'Unknown Staff',
      type: type,
      details: details,
      status: 'pending',
      priority: 'medium'
    });

    await newRequest.save();
    
    console.log(`[SERVICE REQUEST] New ${type} request saved to Main Admin database.`);
    res.status(201).json({ message: 'Service request sent to Main Admin Panel', request: newRequest });
  } catch (error) {
    console.error('Error creating service request:', error);
    res.status(500).json({ message: 'Server error creating service request' });
  }
});

// 15. GET SERVICE REQUESTS (From Main Admin Panel)
app.get('/api/service-requests', async (req, res) => {
  try {
    const db = mongoose.connection.useDb('test');
    const ServiceRequestModel = db.model('ServiceRequest', ServiceRequest.schema);
    
    const requests = await ServiceRequestModel.find({}).sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    console.error('Error fetching service requests:', error);
    res.status(500).json({ message: 'Server error fetching service requests' });
  }
});

// 9. CHANGE PASSWORD: For authenticated users to update their password
app.post('/api/auth/change-password', async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;
    if (!email || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Check if current password is correct
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

    // Hash and save new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: 'Password updated successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while changing password' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Diagnostic: Access from other devices at http://YOUR_IP:${PORT}`);
});

