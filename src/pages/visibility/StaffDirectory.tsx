import {
  Building2,
  Clock,
  Mail,
  MoreVertical,
  Search,
  User,
  Users
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { cn } from '../../utils/cn';

interface StaffMember {
  id: string;
  name: string;
  department: 'Housekeeping' | 'Clinical' | 'Engineering' | 'Management' | 'Admin';
  role: string;
  status: 'on-duty' | 'off-duty' | 'break';
  email: string;
  phone: string;
  shift: string;
  avatar?: string;
}

const GENERATED_STAFF: StaffMember[] = [
  { id: 'STF-001', name: 'Sarah', department: 'Clinical', role: 'Head Nurse', status: 'on-duty', email: 's.connor@humblx.com', phone: '+1 234 567 8901', shift: 'Morning (08:00 - 16:00)' },
  { id: 'STF-002', name: 'Jameela', department: 'Engineering', role: 'Senior Maintenance', status: 'break', email: 'j.bond@humblx.com', phone: '+1 234 567 8902', shift: 'Night (22:00 - 06:00)' },
  { id: 'STF-003', name: 'Nayana', department: 'Management', role: 'Operations Lead', status: 'on-duty', email: 'e.ripley@humblx.com', phone: '+1 234 567 8903', shift: 'General (09:00 - 17:00)' },
  { id: 'STF-004', name: 'Haider', department: 'Housekeeping', role: 'Lead Cleaner', status: 'off-duty', email: 'j.sparrow@humblx.com', phone: '+1 234 567 8904', shift: 'Morning (08:00 - 16:00)' },
  { id: 'STF-005', name: 'Naveen', department: 'Engineering', role: 'Electrical Tech', status: 'on-duty', email: 'n.drake@humblx.com', phone: '+1 234 567 8905', shift: 'Afternoon (14:00 - 22:00)' },
  { id: 'STF-006', name: 'Akhil', department: 'Clinical', role: 'Paramedic', status: 'on-duty', email: 'l.croft@humblx.com', phone: '+1 234 567 8906', shift: 'General (09:00 - 17:00)' },
  { id: 'STF-007', name: 'Mahima', department: 'Admin', role: 'Receptionist', status: 'on-duty', email: 'a.morgan@humblx.com', phone: '+1 234 567 8907', shift: 'Morning (08:00 - 16:00)' },
  { id: 'STF-008', name: 'Joel', department: 'Engineering', role: 'Plumber', status: 'break', email: 'j.miller@humblx.com', phone: '+1 234 567 8908', shift: 'Night (22:00 - 06:00)' },
];

export const StaffDirectory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const departments = ['All', 'Housekeeping', 'Clinical', 'Engineering', 'Management', 'Admin'];

  const filteredStaff = useMemo(() => {
    return GENERATED_STAFF.filter(staff => {
      const matchesSearch = staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staff.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = deptFilter === 'All' || staff.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || staff.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [searchQuery, deptFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = GENERATED_STAFF.length;
    const onDuty = GENERATED_STAFF.filter(s => s.status === 'on-duty').length;
    return { total, onDuty };
  }, []);

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Filter Bar */}
      <div className="flex flex-col xl:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name or staff ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-inter placeholder:text-slate-600"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {departments.map(dept => (
            <button
              key={dept}
              onClick={() => setDeptFilter(dept)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                deptFilter === dept
                  ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20"
                  : "bg-white/5 border-white/10 text-slate-500 hover:text-white"
              )}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Staff</p>
          <p className="text-2xl font-black text-white">{stats.total * 215}</p>
          <p className="text-[9px] text-slate-600 mt-1 uppercase font-bold">In Local Database</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">On-Duty Current</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-black text-emerald-400">{stats.onDuty * 162}</p>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded font-bold">READY</span>
          </div>
          <p className="text-[9px] text-slate-600 mt-1 uppercase font-bold">Real-time update</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Departments</p>
          <p className="text-2xl font-black text-blue-400">12</p>
          <p className="text-[9px] text-slate-600 mt-1 uppercase font-bold">Full Hospital View</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Efficiency Score</p>
          <p className="text-2xl font-black text-indigo-400">94.2%</p>
          <p className="text-[9px] text-slate-600 mt-1 uppercase font-bold">Compliance Avg</p>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredStaff.map((staff) => (
          <div key={staff.id} className="p-6 rounded-2xl bg-[#0f172a]/80 border border-white/5 backdrop-blur-xl group hover:border-blue-500/30 transition-all shadow-2xl flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl rounded-full -z-10 group-hover:bg-blue-500/10 transition-colors" />

            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg">
                <User size={24} />
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                staff.status === 'on-duty' ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" :
                  staff.status === 'break' ? "text-amber-400 border-amber-500/20 bg-amber-500/10" :
                    "text-slate-500 border-white/10 bg-white/5"
              )}>
                {staff.status.replace('-', ' ')}
              </span>
            </div>

            <div className="mb-4">
              <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-0.5">{staff.id}</p>
              <h3 className="font-bold text-slate-200 text-lg leading-tight">{staff.name}</h3>
              <p className="text-xs text-slate-500 font-medium group-hover:text-slate-400 transition-colors">{staff.role}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5">
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Building2 size={13} className="text-slate-500" />
                <span className="font-bold text-slate-300">{staff.department}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Clock size={13} className="text-slate-500" />
                <span>{staff.shift}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Mail size={13} className="text-slate-500" />
                <span className="truncate">{staff.email}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button className="flex-1 py-2 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.1em] text-slate-400 hover:bg-blue-600 hover:text-white hover:border-blue-500 transition-all">
                View Profile
              </button>
              <button className="ml-2 p-2 rounded-lg bg-white/5 border border-white/10 text-slate-500 hover:text-white transition-all">
                <MoreVertical size={16} />
              </button>
            </div>
          </div>
        ))}

        {/* Quick Add Card */}
        <button className="p-6 rounded-2xl border-2 border-dashed border-white/5 bg-transparent hover:bg-white/2 hover:border-blue-500/30 transition-all flex flex-col items-center justify-center text-center group cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-600 group-hover:scale-110 group-hover:text-blue-500 transition-all">
            <Users size={24} />
          </div>
          <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-300">Add New Staff</p>
        </button>
      </div>

      {filteredStaff.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-white/5 border border-dashed border-white/10 flex items-center justify-center text-slate-700 mb-6 font-black text-4xl">?</div>
          <h3 className="text-xl font-bold text-slate-400">No staff found</h3>
          <p className="text-sm text-slate-600 mt-2">Try adjusting your filters or search query.</p>
          <button onClick={() => { setSearchQuery(''); setDeptFilter('All'); }} className="mt-6 px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all">
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};
