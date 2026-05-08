import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Filter,
  InboxIcon,
  MapPin,
  Plus,
  Trash2,
  UserCheck,
  Zap
} from 'lucide-react';
import React, { useState } from 'react';
import { StaffMember } from '../../data/staff';
import { useShiftStore } from '../../store/shiftStore.tsx';
import { useStaffStore } from '../../store/staffStore.tsx';
import { Ticket, TicketStatus, useTicketStore } from '../../store/ticketStore.tsx';
import { cn } from '../../utils/cn';



const priorityColors = {
  low: 'bg-slate-100 text-slate-600 border-slate-200',
  medium: 'bg-blue-50 text-blue-700 border-blue-200',
  high: 'bg-amber-50 text-amber-700 border-amber-200',
  critical: 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm'
};

const priorityIcons = {
  low: '🟢',
  medium: '🔵',
  high: '🟡',
  critical: '🔴'
};

// Columns visible to the Housekeeping Admin
const COLUMNS: { status: TicketStatus; label: string; description: string; color: string; bgColor: string }[] = [
  {
    status: 'reported',
    label: 'Incoming',
    description: 'Sent by Main Admin',
    color: 'text-slate-600',
    bgColor: 'bg-slate-50'
  },
  {
    status: 'dept_assigned',
    label: 'In My Queue',
    description: 'Accepted & pending worker',
    color: 'text-primary',
    bgColor: 'bg-primary/5'
  },
  {
    status: 'worker_assigned',
    label: 'Assigned',
    description: 'Worker dispatched',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50'
  },
  {
    status: 'wip',
    label: 'In Progress',
    description: 'Worker on it',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50'
  },
  {
    status: 'verified',
    label: 'Verified',
    description: 'Task completed',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50'
  },
];

// Worker Option Component
const WorkerOption = ({ worker, isSpecialized, isSelected, onSelect }: { worker: StaffMember; isSpecialized: boolean; isSelected: boolean; onSelect: () => void }) => (
  <button
    onClick={onSelect}
    className={cn(
      "w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-all hover:bg-primary/5 text-sm font-medium",
      isSelected ? "bg-violet-50 text-violet-700" : "text-slate-700"
    )}
  >
    <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 font-bold text-xs text-slate-600">
      {worker.name.charAt(0)}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <p className="font-bold truncate">{worker.name}</p>
        {isSpecialized && (
          <span className="px-1 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[6px] font-black uppercase border border-emerald-100 italic">Preferred</span>
        )}
      </div>
      <p className="text-[9px] text-slate-400 font-bold uppercase">{worker.subRole}</p>
    </div>
    {isSelected && <CheckCircle2 size={14} className="text-violet-600 shrink-0" />}
  </button>
);

// --- Worker Picker Component ---
const WorkerPicker = ({ ticketId, currentValue, ticketZone, ticketRole }: { ticketId: string; currentValue: string; ticketZone: string; ticketRole: string }) => {
  const { assignToWorker } = useTicketStore();
  const { shifts } = useShiftStore();
  const { staffMembers } = useStaffStore();

  const activeHousekeepingStaff = staffMembers.filter(
    s => s.role === 'Housekeeping' && (s.status === 'active' || s.status === 'emergency')
  );

  const [isOpen, setIsOpen] = useState(false);

  const displayValue = currentValue === 'Unassigned' ? 'Assign to Worker' : currentValue;

  const renderWorkerSection = (
    list: typeof activeHousekeepingStaff,
    label: string,
    specializedInZone: StaffMember[]
  ) => (
    <React.Fragment key={label}>
      {list.length > 0 && (
        <div className="px-3 py-1.5 mt-1 text-[8px] font-black uppercase tracking-widest text-slate-400 bg-slate-50/50 rounded-lg">
          {label}
        </div>
      )}
      {list.map(worker => (
        <WorkerOption
          key={worker.id}
          worker={worker}
          isSpecialized={specializedInZone.some(s => s.id === worker.id)}
          isSelected={currentValue === worker.name}
          onSelect={() => {
            assignToWorker(ticketId, worker.name);
            setIsOpen(false);
          }}
        />
      ))}
    </React.Fragment>
  );

  return (
    <div className="relative mt-3">
      <button
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold transition-all focus:outline-none",
          currentValue === 'Unassigned'
            ? "bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 border-dashed"
            : "bg-violet-50 border-violet-200 text-violet-700 shadow-sm"
        )}
      >
        <div className="flex items-center gap-2">
          {currentValue === 'Unassigned' ? (
            <UserCheck size={14} className="text-primary" />
          ) : (
            <div className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center text-[10px] text-violet-800 shrink-0 font-bold">
              {currentValue.charAt(0)}
            </div>
          )}
          <span className="truncate">{displayValue}</span>
        </div>
        {currentValue === 'Unassigned' && <Plus size={12} />}
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="p-2.5 bg-slate-50 border-b border-border flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">On-Duty Workers</span>
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-black">
              {activeHousekeepingStaff.length} Active
            </span>
          </div>
          <div className="max-h-64 overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-slate-200">
            {/* Current Slot Detection */}
            {(() => {
              const now = new Date();
              const hour = now.getHours();
              const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
              const currentDay = dayNames[now.getDay()];

              // Expanded slots to cover 24h
              let currentSlot: string;
              if (hour >= 8 && hour < 16) {
                currentSlot = 'Morning';
              } else if (hour >= 16 && hour < 22) {
                currentSlot = 'Evening';
              } else {
                currentSlot = 'Night';
              }

              // 0. Filter by Shift and Availability: Only show workers ON their current shift
              const staffOnShift = activeHousekeepingStaff.filter(worker => {
                const hasShift = shifts.some(s =>
                  s.name === worker.name &&
                  s.day === currentDay &&
                  s.time.includes(currentSlot)
                );
                return hasShift;
              });

              // 1. Logic for "Match" categorization (ranking)
              const zoneWorkersSet = new Set(
                shifts
                  .filter(s => s.zone === ticketZone && s.day === currentDay)
                  .map(s => s.name)
              );

              const timeMatchWorkersSet = new Set(
                shifts
                  .filter(s => s.time.includes(currentSlot) && s.day === currentDay)
                  .map(s => s.name)
              );

              // 2. Separate into "Best Match" (Zone + Role + Slot), "In Zone", and "Others"
              const specializedInZone = staffOnShift.filter(worker =>
                zoneWorkersSet.has(worker.name) &&
                timeMatchWorkersSet.has(worker.name) &&
                worker.subRole === ticketRole
              );

              const specializedIdSet = new Set(specializedInZone.map(s => s.id));

              const othersInZone = staffOnShift.filter(worker =>
                (zoneWorkersSet.has(worker.name) || timeMatchWorkersSet.has(worker.name)) &&
                !specializedIdSet.has(worker.id)
              );

              const othersIdSet = new Set(othersInZone.map(s => s.id));

              const allOthers = staffOnShift.filter(worker =>
                !specializedIdSet.has(worker.id) &&
                !othersIdSet.has(worker.id)
              );

              return (
                <>
                  {renderWorkerSection(specializedInZone, `Best Match for ${ticketZone}`, specializedInZone)}
                  {renderWorkerSection(othersInZone, `Available in ${ticketZone} / ${currentSlot}`, specializedInZone)}
                  {renderWorkerSection(allOthers, "Other Active Staff", specializedInZone)}
                  {staffOnShift.length === 0 && (
                    <div className="p-4 text-center text-xs text-slate-500 font-medium">No active workers currently on shift.</div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

// --- Ticket Card ---
const TicketCard = ({ ticket, status }: { ticket: Ticket; status: TicketStatus }) => {
  const { assignToDeptHead, deleteTicket, markWip, markVerified } = useTicketStore();

  return (
    <div className="p-4 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all group relative">
      {/* Header Row */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={cn("px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border", priorityColors[ticket.priority])}>
            {priorityIcons[ticket.priority]} {ticket.priority}
          </span>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {ticket.lastActionBy && (
            <span className={cn(
              "px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter border",
              ticket.lastActionBy === 'admin' ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-blue-50 text-blue-600 border-blue-200"
            )}>
              {ticket.lastActionBy === 'admin' ? 'Supervisor Override' : 'Worker Updated'}
            </span>
          )}
          <span className="text-[9px] text-slate-300 font-mono">{ticket.id}</span>
          <button
            onClick={() => {
              const reason = window.prompt("Why are you rejecting/deleting this ticket? (This will notify the Admin)");
              if (reason !== null) {
                deleteTicket(ticket.id, reason || "No reason provided");
              }
            }}
            className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      {/* Content */}
      <h4 className="text-sm font-bold text-slate-900 leading-snug mb-1">{ticket.title}</h4>
      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium mb-1">
        <MapPin size={9} className="text-slate-400" />
        {ticket.room}
      </div>
      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
        <Clock size={9} />
        {ticket.time}
        <span className="mx-1 opacity-20 text-slate-400">•</span>
        <span className="text-[9px] font-black uppercase text-indigo-500">{ticket.targetRole}</span>
      </div>

      {/* Assignment Info */}
      {ticket.assignedToWorker !== 'Unassigned' && (
        <div className="mt-3 pt-3 border-t border-border flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-violet-100 border border-violet-200 flex items-center justify-center font-bold text-[10px] text-violet-700 shrink-0">
            {ticket.assignedToWorker.charAt(0)}
          </div>
          <div>
            <p className="text-[9px] text-slate-400 font-bold uppercase">Assigned Worker</p>
            <p className="text-[10px] font-bold text-violet-700">{ticket.assignedToWorker}</p>
          </div>
        </div>
      )}

      {/* Actions per status */}
      {status === 'reported' && (
        <button
          onClick={() => assignToDeptHead(ticket.id, 'Housekeeping Admin')}
          className="w-full mt-3 py-2.5 rounded-xl bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          <InboxIcon size={12} /> Accept & Queue
          <ArrowRight size={12} />
        </button>
      )}

      {status === 'dept_assigned' && (
        <WorkerPicker ticketId={ticket.id} currentValue={ticket.assignedToWorker} ticketZone={ticket.zone} ticketRole={ticket.targetRole} />
      )}

      {status === 'worker_assigned' && (
        <div className="flex flex-col gap-2 mt-3">
          <button
            onClick={() => markWip(ticket.id, 'worker')}
            className="w-full py-1.5 rounded-lg border border-blue-200 bg-blue-50/50 text-blue-600 text-[8px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all opacity-40 hover:opacity-100 border-dashed"
          >
            [Simulate Resident: Start Task]
          </button>
          <button
            onClick={() => markWip(ticket.id, 'admin')}
            className="w-full py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-black uppercase tracking-widest hover:bg-amber-100 transition-all flex flex-col items-center justify-center gap-1 shadow-sm group/btn"
          >
            <div className="flex items-center gap-2">
              <Zap size={12} /> Mark In Progress
            </div>
            <span className="text-[8px] opacity-0 group-hover/btn:opacity-60 transition-opacity">Manual Supervisor Override</span>
          </button>
        </div>
      )}

      {status === 'wip' && (
        <div className="flex flex-col gap-2 mt-3">
          <button
            onClick={() => markVerified(ticket.id, 'worker')}
            className="w-full py-1.5 rounded-lg border border-blue-200 bg-blue-50/50 text-blue-600 text-[8px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all opacity-40 hover:opacity-100 border-dashed"
          >
            [Simulate Resident: Mark Done]
          </button>
          <button
            onClick={() => markVerified(ticket.id, 'admin')}
            className="w-full py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all flex flex-col items-center justify-center gap-1 shadow-sm group/btn"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={12} /> Mark Verified
            </div>
            <span className="text-[8px] opacity-0 group-hover/btn:opacity-60 transition-opacity">Manual Supervisor Override</span>
          </button>
        </div>
      )}
    </div>
  );
};

// --- Main Component ---
export const TicketKanban = () => {
  const { tickets } = useTicketStore();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ priority: 'all', room: '' });

  const visibleTickets = tickets
    .filter(t => t.department === 'Housekeeping')
    .filter(t => filters.priority === 'all' || t.priority === filters.priority)
    .filter(t => !filters.room || t.room.toLowerCase().includes(filters.room.toLowerCase()));

  const incomingCount = visibleTickets.filter(t => t.status === 'reported').length;

  return (
    <div className="flex flex-col gap-6 h-full relative">
      {/* Page Header */}
      <div className="flex items-center justify-end">
        <div className="flex items-center gap-3">
          {/* Incoming alert badge */}
          {incomingCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black uppercase tracking-widest animate-pulse">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              {incomingCount} New
            </div>
          )}

          {/* Filter */}
          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-bold uppercase tracking-widest",
                isFilterOpen || filters.priority !== 'all' || filters.room
                  ? "bg-primary border-primary text-primary-foreground"
                  : "bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900"
              )}
            >
              <Filter size={14} /> Filter
              {(filters.priority !== 'all' || filters.room) && (
                <span className="w-2 h-2 rounded-full bg-current" />
              )}
            </button>

            {isFilterOpen && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-xl p-4 z-50 animate-in fade-in duration-200">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="priorityFilter" className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Priority</label>
                    <select
                      id="priorityFilter"
                      value={filters.priority}
                      onChange={e => setFilters({ ...filters, priority: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-slate-900"
                    >
                      <option value="all">All Priorities</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="roomFilter" className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Room / Location</label>
                    <input
                      id="roomFilter"
                      type="text"
                      placeholder="Search room..."
                      value={filters.room}
                      onChange={e => setFilters({ ...filters, room: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none placeholder:text-slate-400 text-slate-900"
                    />
                  </div>
                  {(filters.priority !== 'all' || filters.room) && (
                    <button
                      onClick={() => { setFilters({ priority: 'all', room: '' }); setIsFilterOpen(false); }}
                      className="w-full py-2 text-[10px] font-bold text-rose-600 hover:text-rose-700 transition-colors uppercase tracking-widest border-t border-border pt-3"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-200 flex-1">
        {COLUMNS.map(col => {
          const colTickets = visibleTickets.filter(t => t.status === col.status);
          return (
            <div key={col.status} className="flex flex-col gap-4 min-w-[280px] flex-1">
              {/* Column Header */}
              <div className={cn("px-4 py-3 rounded-2xl border border-border flex items-center justify-between", col.bgColor)}>
                <div>
                  <h3 className={cn("font-black uppercase tracking-widest text-[10px]", col.color)}>{col.label}</h3>
                  <p className="text-[9px] text-slate-400 font-medium mt-0.5">{col.description}</p>
                </div>
                <span className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border", col.bgColor, col.color, "border-current/20")}>
                  {colTickets.length}
                </span>
              </div>

              {/* Column Body */}
              <div className="flex-1 space-y-3 rounded-2xl bg-slate-50/60 border border-dashed border-border p-2 min-h-[200px]">
                {colTickets.length === 0 ? (
                  <div className="h-24 flex items-center justify-center text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                    Empty
                  </div>
                ) : (
                  colTickets.map(ticket => (
                    <TicketCard key={ticket.id} ticket={ticket} status={col.status} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
