const Staff = require('../models/Staff');
const Shift = require('../models/Shift');

// Parse shift time string and return { startHour, startMin, endHour, endMin }
const parseShiftTime = (timeStr) => {
  // e.g. "Morning (08:00 - 16:00)"
  const match = timeStr.match(/(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})/);
  if (!match) return null;
  return {
    startHour: parseInt(match[1]),
    startMin: parseInt(match[2]),
    endHour: parseInt(match[3]),
    endMin: parseInt(match[4]),
  };
};

// Returns true if current time (in minutes since midnight) is within the shift
const isShiftActive = (timeStr, nowHour, nowMin) => {
  const parsed = parseShiftTime(timeStr);
  if (!parsed) return false;

  const nowTotal = nowHour * 60 + nowMin;
  const startTotal = parsed.startHour * 60 + parsed.startMin;
  const endTotal = parsed.endHour * 60 + parsed.endMin;

  // Handle overnight shifts (e.g. Night: 22:00 - 06:00)
  if (endTotal < startTotal) {
    return nowTotal >= startTotal || nowTotal < endTotal;
  }
  return nowTotal >= startTotal && nowTotal < endTotal;
};

// Returns the current short day name, e.g. 'Wed'
const getCurrentDay = () => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[new Date().getDay()];
};

// Returns the Monday of the current week as a Date
const getCurrentWeekStart = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const runStatusCheck = async () => {
  try {
    const now = new Date();
    const nowHour = now.getHours();
    const nowMin = now.getMinutes();
    const currentDay = getCurrentDay();

    const weekStart = getCurrentWeekStart();
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    // Get all shifts for today in the current week
    const todayShifts = await Shift.find({
      day: currentDay,
      weekStart: { $gte: weekStart, $lt: weekEnd }
    });

    // Find which staff are currently on an active shift
    const activeStaffIds = new Set();
    const staffOnShiftToday = new Set();

    for (const shift of todayShifts) {
      staffOnShiftToday.add(shift.staffId);
      if (isShiftActive(shift.time, nowHour, nowMin)) {
        activeStaffIds.add(shift.staffId);
      }
    }

    // Set active for staff currently in shift
    for (const staffId of activeStaffIds) {
      await Staff.findOneAndUpdate(
        { staffId },
        { status: 'active' }
      );
    }

    // Set offline for staff who have a shift today but it's not active now
    for (const staffId of staffOnShiftToday) {
      if (!activeStaffIds.has(staffId)) {
        // Only reset if they're not manually set to busy/break/emergency
        await Staff.findOneAndUpdate(
          { staffId, status: { $in: ['active'] } },
          { status: 'offline' }
        );
      }
    }

    console.log(`[ShiftStatus] ${now.toLocaleTimeString()} — Active: ${[...activeStaffIds].join(', ') || 'none'}`);
  } catch (err) {
    console.error('[ShiftStatus] Error:', err.message);
  }
};

const startShiftStatusJob = () => {
  // Run every minute (60000 ms)
  setInterval(runStatusCheck, 60000);
  // Run immediately on startup too
  runStatusCheck();
  console.log('[ShiftStatus] Auto-status job started (runs every minute)');
};

module.exports = { startShiftStatusJob };
