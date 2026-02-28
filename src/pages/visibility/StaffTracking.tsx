import { CheckCircle2, MapPin, User } from 'lucide-react';
import React from 'react';
import { cn } from '../../utils/cn';

interface Staff {
  id: string;
  name: string;
  role: string;
  location: string;
  task: string;
  completion: number;
  status: 'active' | 'break' | 'emergency';
}

const staffList: Staff[] = [
  {
    id: '1',
    name: 'Saranya',
    role: 'Housekeeping',
    location: 'Ward A - Room 102',
    task: 'Sterilization',
    completion: 85,
    status: 'active'
  },
  {
    id: '2',
    name: 'Jayan',
    role: 'Maintenance',
    location: 'Radiology Dept',
    task: 'AC Repair',
    completion: 40,
    status: 'active'
  },
  {
    id: '3',
    name: 'Emmanuel',
    role: 'Supervision',
    location: 'Main Lobby',
    task: 'Inspection',
    completion: 100,
    status: 'active'
  },
  {
    id: '4',
    name: 'Haider',
    role: 'Housekeeping',
    location: 'Cafeteria',
    task: 'Cleaning',
    completion: 10,
    status: 'emergency'
  }
];

export const StaffTracking: React.FC = () => {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <h3 className="font-bold text-slate-200 flex items-center gap-2">
          <User size={16} className="text-indigo-400" />
          Staff Tracking
        </h3>
        <span className="text-xs text-slate-500 font-medium">{staffList.length} Active Staff</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/5">
        {staffList.map((staff) => (
          <div key={staff.id} className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <User size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-200 truncate">{staff.name}</h4>
                  <span className={cn(
                    "w-2 h-2 rounded-full",
                    staff.status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
                      staff.status === 'emergency' ? "bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.5)]" : "bg-slate-500"
                  )} />
                </div>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{staff.role}</p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <MapPin size={12} className="text-slate-500" />
                <span className="truncate">{staff.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <CheckCircle2 size={12} className="text-emerald-500" />
                <span className="truncate">{staff.task}</span>
              </div>
            </div>

            <div className="mt-3">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-tighter">
                <span>Task Progress</span>
                <span className="text-slate-300">{staff.completion}%</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    staff.completion === 100 ? "bg-emerald-500" : "bg-indigo-500"
                  )}
                  style={{ width: `${staff.completion}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
