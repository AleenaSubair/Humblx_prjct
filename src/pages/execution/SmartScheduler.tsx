import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  User,
  UserPlus
} from 'lucide-react';
import React from 'react';
import { cn } from '../../utils/cn';

const hours = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const shifts = [
  { id: 1, name: 'John ', day: 'Mon', time: '08:00', type: 'Cleaning', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { id: 2, name: 'Aleena', day: 'Mon', time: '12:00', type: 'Sterilization', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
  { id: 3, name: 'Sonu', day: 'Wed', time: '10:00', type: 'Maintenance', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  { id: 4, name: 'Cholai', day: 'Fri', time: '14:00', type: 'Inspection', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
];

export const SmartScheduler: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
            <button className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors">
              <ChevronLeft size={16} />
            </button>
            <div className="px-4 text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <CalendarIcon size={14} className="text-blue-500" />
              Feb 24 - Mar 02, 2026
            </div>
            <button className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
          <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest">
            Today
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            AI Optimized
          </div>
          <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all">
            <UserPlus size={16} /> Assign Shift
          </button>
        </div>
      </div>

      {/* Scheduler Grid */}
      <div className="flex-1 overflow-x-auto overflow-y-auto min-h-[500px] border border-white/5 rounded-2xl bg-[#0f172a]/40 backdrop-blur-sm shadow-2xl">
        <div className="min-w-[1000px]">
          {/* Grid Header */}
          <div className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-white/5">
            <div className="p-4 border-r border-white/5" />
            {days.map(day => (
              <div key={day} className="p-4 text-center border-r border-white/5 last:border-0">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{day}</span>
              </div>
            ))}
          </div>

          {/* Grid Body */}
          {hours.map(hour => (
            <div key={hour} className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-white/5 last:border-0 min-h-[80px]">
              <div className="p-4 border-r border-white/5 flex items-center justify-center">
                <span className="text-[10px] font-bold text-slate-600">{hour}</span>
              </div>
              {days.map(day => {
                const shift = shifts.find(s => s.day === day && s.time === hour);
                return (
                  <div key={day} className="p-2 border-r border-white/5 last:border-0 relative group">
                    {shift ? (
                      <div className={cn(
                        "h-full rounded-xl p-3 border transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-xl",
                        shift.color
                      )}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[9px] font-black uppercase tracking-tighter opacity-80">{shift.type}</span>
                          <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Clock size={10} />
                          </button>
                        </div>
                        <h4 className="text-[11px] font-bold truncate">{shift.name}</h4>
                        <div className="flex items-center gap-1 mt-2">
                          <div className="w-1 h-1 rounded-full bg-current opacity-50" />
                          <span className="text-[8px] font-bold opacity-60">Floor 4</span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full rounded-xl bg-transparent opacity-0 group-hover:opacity-100 group-hover:bg-white/2 border border-dashed border-white/10 flex items-center justify-center transition-all cursor-crosshair">
                        <Plus size={16} className="text-slate-700" />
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
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <User size={14} className="text-blue-500" />
          On-Call Available Staff
        </h3>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {['Aleena', 'Arjun', 'Sonu', 'Sidharth', 'Cholai'].map((name, i) => (
            <div key={i} className="flex-shrink-0 flex items-center gap-3 p-3 rounded-xl bg-white/2 border border-white/5 hover:border-blue-500/30 transition-all cursor-pointer group">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center">
                <User size={16} className="text-slate-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-200">{name}</p>
                <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase mt-0.5">
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  Available
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
