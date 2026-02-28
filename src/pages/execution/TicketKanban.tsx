import {
  Clock,
  Filter,
  MoreHorizontal,
  Plus,
  User
} from 'lucide-react';
import React from 'react';
import { cn } from '../../utils/cn';

interface Ticket {
  id: string;
  title: string;
  room: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedTo: string;
  time: string;
  status: 'reported' | 'assigned' | 'wip' | 'verified';
}

const tickets: Ticket[] = [
  {
    id: 'T-1001',
    title: 'AC Leakage fixing',
    room: 'Room 204',
    priority: 'high',
    assignedTo: 'Aleesha',
    time: '45m ago',
    status: 'wip'
  },
  {
    id: 'T-1002',
    title: 'Sterilization Required',
    room: 'OT - 2',
    priority: 'critical',
    assignedTo: 'Sarah',
    time: '12m ago',
    status: 'assigned'
  },
  {
    id: 'T-1003',
    title: 'Bed sheet replacement',
    room: 'Ward B - 12',
    priority: 'low',
    assignedTo: 'John',
    time: '1h ago',
    status: 'reported'
  }
];

const priorityColors = {
  low: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  medium: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  high: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_10px_rgba(244,63,94,0.1)]'
};

const Column = ({ title, status, count }: any) => (
  <div className="flex flex-col gap-4 min-w-[300px] flex-1">
    <div className="flex items-center justify-between px-2">
      <div className="flex items-center gap-2">
        <h3 className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">{title}</h3>
        <span className="px-1.5 py-0.5 rounded-md bg-white/5 text-slate-500 text-[10px] font-bold">{count}</span>
      </div>
      <button className="text-slate-600 hover:text-white transition-colors">
        <MoreHorizontal size={14} />
      </button>
    </div>

    <div className="flex-1 space-y-4 rounded-2xl bg-white/2 border border-dashed border-white/5 p-2">
      {tickets.filter(t => t.status === status).map(ticket => (
        <div
          key={ticket.id}
          className="p-4 rounded-xl bg-[#0f172a] border border-white/5 shadow-xl hover:border-blue-500/30 transition-all cursor-move group"
        >
          <div className="flex justify-between items-start mb-3">
            <span className={cn(
              "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter border",
              priorityColors[ticket.priority]
            )}>
              {ticket.priority}
            </span>
            <span className="text-[10px] text-slate-500 font-mono italic">{ticket.id}</span>
          </div>
          <h4 className="text-sm font-bold text-slate-200 group-hover:text-blue-400 transition-colors">{ticket.title}</h4>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">{ticket.room}</p>

          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] border border-white/10">
                <User size={12} className="text-slate-500" />
              </div>
              <span className="text-[10px] text-slate-400 font-medium">{ticket.assignedTo}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-slate-600">
              <Clock size={10} />
              <span>{ticket.time}</span>
            </div>
          </div>
        </div>
      ))}

      <button className="w-full py-3 rounded-xl border border-dashed border-white/10 text-slate-500 hover:text-white hover:bg-white/5 hover:border-white/20 transition-all text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2">
        <Plus size={14} /> Add Ticket
      </button>
    </div>
  </div>
);

export const TicketKanban: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0f172a] bg-slate-800 flex items-center justify-center">
                <User size={14} className="text-slate-400" />
              </div>
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-[#0f172a] bg-blue-600 flex items-center justify-center text-[10px] font-bold">
              +5
            </div>
          </div>
          <div className="h-6 w-[1px] bg-white/10" />
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest">
            <Filter size={14} /> Filter
          </button>
        </div>

        <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all">
          <Plus size={16} /> New Ticket
        </button>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/5">
        <Column title="Reported" status="reported" count={1} />
        <Column title="Assigned" status="assigned" count={1} />
        <Column title="In Progress" status="wip" count={1} />
        <Column title="Verified" status="verified" count={0} />
      </div>
    </div>
  );
};
