import {
  Briefcase,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Trash2,
  User,
  UserPlus,
  X
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { StaffMember, ZONES } from '../../data/staff';
import { Shift, useShiftStore } from '../../store/shiftStore.tsx';
import { useStaffStore } from '../../store/staffStore.tsx';
import { cn } from '../../utils/cn';

const shiftBlocks = ['Morning (08:00 - 16:00)', 'Evening (14:00 - 22:00)', 'Night (22:00 - 06:00)'];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SmartScheduler = () => {
  const { shifts, addShifts, deleteShift, setWeekStart } = useShiftStore();
  const { staffMembers, updateStaff } = useStaffStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const dateInputRef = useRef<HTMLInputElement>(null);

  const weekRange = useMemo(() => {
    const start = new Date(currentDate);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
    start.setDate(diff);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const format = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    const year = start.getFullYear();

    // Build a map: day name -> actual Date for this week
    const dayDateMap: Record<string, Date> = {};
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    dayNames.forEach((name, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dayDateMap[name] = d;
    });

    return {
      display: `${format(start)} - ${format(end)}, ${year}`,
      start,
      end,
      dayDateMap
    };
  }, [currentDate]);

  // Returns true if a day (e.g. 'Mon') is strictly before today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPastDay = (day: string): boolean => {
    const d = weekRange.dayDateMap[day];
    if (!d) return false;
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy < today;
  };
  const isToday = (day: string): boolean => {
    const d = weekRange.dayDateMap[day];
    if (!d) return false;
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy.getTime() === today.getTime();
  };

  const navigateWeek = (direction: number) => {
    const next = new Date(currentDate);
    next.setDate(currentDate.getDate() + (direction * 7));
    setCurrentDate(next);
    // Compute the Monday of the new week and tell the store
    const day = next.getDay();
    const diff = next.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(next);
    monday.setDate(diff);
    monday.setHours(0, 0, 0, 0);
    setWeekStart(monday.toISOString());
  };

  // Get current day name for default selection (e.g., 'Mon')
  const currentDayName = useMemo(() => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return dayNames[new Date().getDay()] === 'Sun' ? 'Sun' : days[new Date().getDay() - 1] || 'Mon';
  }, []);

  const [newShift, setNewShift] = useState({
    staffId: '',
    zone: ZONES[0].name,
    day: currentDayName,
    time: 'Morning (08:00 - 16:00)',
    applyToWeek: false
  });

  const openAssignmentModal = (day?: string, time?: string) => {
    setNewShift(prev => ({
      ...prev,
      day: day || prev.day,
      time: time || prev.time,
      applyToWeek: false
    }));
    setIsModalOpen(true);
  };

  const filteredStaff = useMemo(() => {
    return staffMembers.filter((s: StaffMember) => 
      s.role.toLowerCase() === 'housekeeping'
    );
  }, [staffMembers]);

  // Staff assigned to the CURRENTLY SELECTED time block and day
  const assignedToSelectedTime = useMemo(() => {
    return new Set(
      shifts
        .filter(s => {
          const matchesTime = s.time === newShift.time;
          // If applying to week, any assignment in this time slot blocks them
          // If single day, only an assignment on THAT day in this time slot blocks them
          const matchesDay = newShift.applyToWeek ? true : s.day === newShift.day;
          return matchesTime && matchesDay;
        })
        .map(s => s.name)
    );
  }, [shifts, newShift.time, newShift.day, newShift.applyToWeek]);

  // For roster bar: staff who have ANY shift assigned
  const assignedStaffNames = useMemo(() => new Set(shifts.map(s => s.name)), [shifts]);
  const unassignedStaff = filteredStaff.filter(s => !assignedStaffNames.has(s.name));

  // Dropdown: only show staff NOT already assigned to the selected context
  const availableStaffForDropdown = filteredStaff.filter(s => !assignedToSelectedTime.has(s.name));

  const handleAddShift = async () => {
    const staff = staffMembers.find(s => s.id === newShift.staffId);
    if (!staff) return;

    const color = 'bg-primary/5 text-primary border-primary/20';
    const targetDays = newShift.applyToWeek ? days : [newShift.day];

    const newShifts: Omit<Shift, 'id'>[] = targetDays.map((day) => ({
      staffId: staff.id,
      weekStart: weekRange.start.toISOString(),
      name: staff.name,
      subRole: staff.subRole,
      day,
      time: newShift.time,
      type: newShift.applyToWeek ? 'Weekly' : 'Assignment',
      zone: newShift.zone,
      color
    }));

    await addShifts(newShifts);
    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6 h-full relative">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Shift Scheduler
            </h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">
              Full-Shift Zone Assignment
            </p>
          </div> */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1 ml-4 shadow-sm">
            <button
              onClick={() => navigateWeek(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => dateInputRef.current?.showPicker()}
              className="px-4 text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2 cursor-pointer hover:bg-slate-100 py-2 rounded-lg transition-all relative"
            >
              <CalendarIcon size={14} className="text-primary" />
              {weekRange.display}
              <input
                ref={dateInputRef}
                type="date"
                className="absolute inset-0 opacity-0 pointer-events-none"
                onChange={(e) => e.target.value && setCurrentDate(new Date(e.target.value))}
              />
            </button>
            <button
              onClick={() => navigateWeek(1)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm transition-all"
          >
            <UserPlus size={16} /> Assign Shift
          </button>
        </div>
      </div>

      {/* Scheduler Grid */}
      <div className="flex-1 overflow-x-auto overflow-y-auto min-h-[500px] border border-border rounded-2xl bg-card shadow-sm">
        <div className="min-w-[1000px]">
          {/* Grid Header */}
          <div className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-border bg-slate-50/50">
            <div className="p-4 border-r border-border" />
            {days.map(day => (
              <div
                key={day}
                className={cn(
                  "p-4 text-center border-r border-border last:border-0 font-inter",
                  isPastDay(day) && "bg-slate-100/80",
                  isToday(day) && "bg-primary/5"
                )}
              >
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-[0.2em]",
                  isPastDay(day) ? "text-slate-300" : isToday(day) ? "text-primary" : "text-slate-500"
                )}>{day}</span>
                {isToday(day) && (
                  <div className="text-[8px] text-primary font-bold mt-0.5">Today</div>
                )}
                {isPastDay(day) && (
                  <div className="text-[8px] text-slate-300 font-bold mt-0.5">Past</div>
                )}
              </div>
            ))}
          </div>

          {/* Grid Body */}
          {shiftBlocks.map(block => (
            <div key={block} className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-border last:border-0 min-h-[120px]">
              <div className="p-4 border-r border-border flex flex-col items-center justify-center bg-slate-50/30 text-center">
                <span className="text-[10px] font-bold text-slate-900">{block.split(' ')[0]}</span>
                <span className="text-[8px] text-slate-500 font-bold mt-1">{block.split(' ')[1]} {block.split(' ')[2]} {block.split(' ')[3]}</span>
              </div>
              {days.map(day => {
                const dayShifts = shifts.filter(s => s.day === day && s.time === block);
                const past = isPastDay(day);
                const todayDay = isToday(day);
                return (
                  <div
                    key={day}
                    className={cn(
                      "p-2 border-r border-border last:border-0 relative group flex flex-col gap-1 transition-colors",
                      past && "bg-slate-50/80",
                      todayDay && "bg-primary/[0.02]"
                    )}
                  >
                    {dayShifts.map(shift => (
                      <div key={shift.id} className={cn(
                        "rounded-xl p-2 border transition-all duration-300 shadow-sm group/card relative",
                        past ? "opacity-40 grayscale" : shift.color
                      )}>
                        {!past && (
                          <button
                            onClick={() => deleteShift(shift.id)}
                            className="absolute top-1 right-1 p-0.5 rounded opacity-0 group-hover/card:opacity-100 transition-opacity hover:bg-black/10"
                            title="Remove shift"
                          >
                            <Trash2 size={9} />
                          </button>
                        )}
                        <h4 className="text-[10px] font-bold truncate pr-3">{shift.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[7px] font-black uppercase tracking-tighter bg-white/40 px-1 rounded-sm border border-black/5 whitespace-nowrap overflow-hidden text-ellipsis max-w-[60px]">
                            {shift.subRole}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <MapPin size={8} className="opacity-50" />
                          <span className="text-[8px] font-bold opacity-60">{shift.zone}</span>
                        </div>
                      </div>
                    ))}
                    {dayShifts.length === 0 && !past && (
                      <button 
                        onClick={() => openAssignmentModal(day, block)}
                        className="w-full h-full rounded-xl bg-transparent opacity-0 group-hover:opacity-100 group-hover:bg-slate-100 border border-dashed border-slate-200 flex items-center justify-center transition-all cursor-crosshair"
                      >
                        <Plus size={16} className="text-slate-300" />
                      </button>
                    )}
                    {past && dayShifts.length === 0 && (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-[8px] text-slate-300 font-bold">—</span>
                      </div>
                    )}
                  </div>
                );
              })}

            </div>
          ))}
        </div>
      </div>

      {/* Staff Availability Bar */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Briefcase size={14} className="text-primary" />
          Housekeeping Roster
        </h3>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {unassignedStaff.length === 0 ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All staff are assigned for this week!</span>
            </div>
          ) : (
            unassignedStaff.map((staff: StaffMember) => (
              <button
                key={staff.id}
                onClick={() => { setNewShift({ ...newShift, staffId: staff.id }); setIsModalOpen(true); }}
                className="flex-shrink-0 flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer group text-left"
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-primary/20">
                  <User size={16} className="text-slate-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 leading-tight">{staff.name}</p>
                  <p className="text-[9px] text-primary font-bold">{staff.subRole}</p>
                  <div className="flex items-center gap-1.5 text-[8px] text-slate-400 font-bold uppercase mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>Pending</span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Assignment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-border flex items-center justify-between bg-slate-50/50 rounded-t-3xl">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">New Shift Assignment</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div className="space-y-2">
                <label htmlFor="staffSelect" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Select Staff</label>
                <select
                  id="staffSelect"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary transition-all appearance-none bg-white"
                  value={newShift.staffId}
                  onChange={(e) => setNewShift({ ...newShift, staffId: e.target.value })}
                >
                  <option value="">Pick a Team Member</option>
                  {availableStaffForDropdown.length === 0 ? (
                    <option disabled>All staff assigned to this shift</option>
                  ) : (
                    availableStaffForDropdown.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.subRole})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="zoneSelect" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Target Zone</label>
                  <select
                    id="zoneSelect"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary appearance-none bg-white"
                    value={newShift.zone}
                    onChange={(e) => setNewShift({ ...newShift, zone: e.target.value })}
                  >
                    {ZONES.map(z => <option key={z.id} value={z.name}>{z.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="daySelect" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Start Day</label>
                  <select
                    id="daySelect"
                    className={cn(
                      "w-full p-3 rounded-xl border text-sm outline-none appearance-none transition-all",
                      newShift.applyToWeek ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed" : "bg-white border-slate-200 focus:border-primary"
                    )}
                    value={newShift.day}
                    onChange={(e) => setNewShift({ ...newShift, day: e.target.value })}
                    disabled={newShift.applyToWeek}
                  >
                    {days.filter(d => !isPastDay(d)).map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {/* Apply to Week Toggle */}
              <button
                onClick={() => setNewShift({ ...newShift, applyToWeek: !newShift.applyToWeek })}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
                  newShift.applyToWeek
                    ? "bg-primary/5 border-primary/30 text-primary"
                    : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300"
                )}
              >
                <div className="flex items-center gap-3">
                  <CalendarIcon size={16} className={newShift.applyToWeek ? "text-primary" : "text-slate-400"} />
                  <div className="text-left">
                    <p className="text-xs font-black uppercase tracking-widest">Apply to Whole Week</p>
                    <p className="text-[9px] mt-0.5 opacity-70">Creates a shift block for all 7 days</p>
                  </div>
                </div>
                <div className={cn(
                  "w-10 h-5 rounded-full transition-all relative",
                  newShift.applyToWeek ? "bg-primary" : "bg-slate-200"
                )}>
                  <div className={cn(
                    "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all",
                    newShift.applyToWeek ? "left-[22px]" : "left-0.5"
                  )} />
                </div>
              </button>

              <div className="space-y-2">
                <label htmlFor="shiftSelect" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Employment Shift</label>
                <div className="flex flex-col gap-2">
                  {shiftBlocks.map(block => (
                    <button
                      key={block}
                      onClick={() => setNewShift({ ...newShift, time: block })}
                      className={cn(
                        "p-3 rounded-xl border text-[11px] font-bold transition-all text-left flex justify-between items-center",
                        newShift.time === block ? "bg-primary border-primary text-primary-foreground shadow-md" : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      <span>{block.split(' ')[0]} Shift</span>
                      <span className={cn("text-[9px] opacity-80", newShift.time === block ? "text-primary-foreground" : "text-slate-400")}>
                        {block.split(' ')[1]} {block.split(' ')[2]} {block.split(' ')[3]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50/50 rounded-b-3xl flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-bold uppercase tracking-widest text-slate-600 hover:bg-white transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAddShift}
                disabled={!newShift.staffId}
                className="flex-[2] py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest hover:bg-primary/90 disabled:opacity-50 transition-all shadow-md"
              >
                {newShift.applyToWeek ? 'Assign Full Week' : 'Assign Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
