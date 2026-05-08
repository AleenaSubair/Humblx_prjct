import {
  Building2,
  Mail,
  Phone,
  Plus,
  Search,
  Send,
  Trash2,
  User
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { STAFF_SUB_ROLES, StaffMember } from '../../data/staff';
import { useStaffStore } from '../../store/staffStore.tsx';
import { cn } from '../../utils/cn';

const GENERATED_STAFF_IDS = ['STF-001', 'STF-002', 'STF-004']; 

export const StaffDirectory = () => {
  const { staffMembers, addStaff, deleteStaff, updateStaff, loading, error } = useStaffStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [inviteStatus, setInviteStatus] = useState<Record<string, 'idle' | 'sending' | 'sent' | 'error'>>({});

  const sendInvite = async (staffId: string) => {
    setInviteStatus(prev => ({ ...prev, [staffId]: 'sending' }));
    try {
      const res = await fetch('http://localhost:5000/api/staff/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId }),
      });
      if (res.ok) {
        setInviteStatus(prev => ({ ...prev, [staffId]: 'sent' }));
        setTimeout(() => setInviteStatus(prev => ({ ...prev, [staffId]: 'idle' })), 3000);
      } else {
        setInviteStatus(prev => ({ ...prev, [staffId]: 'error' }));
        setTimeout(() => setInviteStatus(prev => ({ ...prev, [staffId]: 'idle' })), 3000);
      }
    } catch {
      setInviteStatus(prev => ({ ...prev, [staffId]: 'error' }));
      setTimeout(() => setInviteStatus(prev => ({ ...prev, [staffId]: 'idle' })), 3000);
    }
  };

  // Form State
  const [newStaff, setNewStaff] = useState<Partial<StaffMember>>({
    name: '',
    role: 'Housekeeping',
    subRole: 'General Cleaner',
    status: 'offline',
    location: 'Unassigned',
    task: 'Idle',
    completion: 0,
    email: '',
    phone: ''
  });

  const filteredStaff = useMemo(() => {
    if (!staffMembers) return [];
    return staffMembers.filter(staff => {
      const name = staff.name || '';
      const id = staff.id || '';
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || staff.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [staffMembers, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    if (!staffMembers) return { total: 0, onDuty: 0 };
    const total = staffMembers.length;
    const onDuty = staffMembers.filter(s => s.status === 'active').length;
    return { total, onDuty };
  }, [staffMembers]);

  const getStatusBadgeColor = (status: StaffMember['status']): string => {
    if (status === 'active') return "text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100";
    if (status === 'busy') return "text-indigo-700 border-indigo-200 bg-indigo-50 hover:bg-indigo-100";
    if (status === 'break') return "text-amber-700 border-amber-200 bg-amber-50 hover:bg-amber-100";
    if (status === 'emergency') return "text-rose-700 border-rose-200 bg-rose-50 hover:bg-rose-100";
    return "text-slate-500 border-slate-200 bg-slate-50 hover:bg-slate-100";
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.name || !newStaff.email) return;

    await addStaff(newStaff as Omit<StaffMember, 'id'>);
    setIsAddModalOpen(false);
    setNewStaff({
      name: '',
      role: 'Housekeeping',
      subRole: 'General Cleaner',
      status: 'offline',
      location: 'Unassigned',
      task: 'Idle',
      completion: 0,
      email: '',
      phone: ''
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading staff records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 mb-6">
          <p className="font-bold">Error loading staff: {error}</p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Filter Bar */}
      <div className="flex flex-col xl:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search Housekeeping staff..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-card border border-border text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-inter placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Staff</p>
          <p className="text-2xl font-black text-slate-900">{stats.total}</p>
          <p className="text-[9px] text-slate-500 mt-1 uppercase font-bold">Housekeeping Team</p>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">On-Duty Current</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-black text-emerald-600">{stats.onDuty}</p>
            <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-bold">READY</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-1 uppercase font-bold">Real-time update</p>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredStaff.map((staff) => (
          <div key={staff.id} className="p-6 rounded-2xl bg-card border border-border group hover:border-primary/30 transition-all shadow-sm flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-2xl rounded-full -z-10 group-hover:bg-primary/10 transition-colors" />

            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-sm">
                <User size={24} />
              </div>
              <button
                onClick={() => {
                  const statuses: StaffMember['status'][] = ['active', 'busy', 'break', 'emergency', 'offline'];
                  const currentIndex = statuses.indexOf(staff.status);
                  const nextStatus = statuses[(currentIndex + 1) % statuses.length];
                  updateStaff(staff.id, { status: nextStatus });
                }}
                className={cn(
                  "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border transition-all active:scale-90",
                  getStatusBadgeColor(staff.status)
                )}
                title="Click to toggle status"
              >
                {staff.status}
              </button>
            </div>

            <div className="mb-4">
              <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-0.5">{staff.id}</p>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">{staff.name}</h3>
              <p className="text-xs text-slate-500 font-medium group-hover:text-slate-600 transition-colors">{staff.subRole}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <Building2 size={13} className="text-slate-400" />
                <span className="font-bold text-slate-700">{staff.role}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <Mail size={13} className="text-slate-400" />
                <span className="truncate">{staff.email}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <Phone size={13} className="text-slate-400" />
                <span className="font-medium text-slate-700">{staff.phone}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2">
              <button
                onClick={() => sendInvite(staff.id)}
                disabled={inviteStatus[staff.id] === 'sending' || inviteStatus[staff.id] === 'sent'}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all",
                  inviteStatus[staff.id] === 'sent'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : inviteStatus[staff.id] === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600'
                )}
                title={staff.email ? `Send invite to ${staff.email}` : 'No email on record'}
              >
                {inviteStatus[staff.id] === 'sending' ? (
                  <div className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                ) : (
                  <Send size={12} />
                )}
                <span>
                  {inviteStatus[staff.id] === 'sent' ? 'Sent!' : inviteStatus[staff.id] === 'error' ? 'Failed' : 'Invite'}
                </span>
              </button>
              <button
                onClick={() => deleteStaff(staff.id)}
                className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}

        {/* Quick Add Card */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="p-6 rounded-2xl border-2 border-dashed border-border bg-transparent hover:bg-slate-50 hover:border-primary/30 transition-all flex flex-col items-center justify-center text-center group cursor-pointer h-full min-h-[320px]"
        >
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:text-primary transition-all">
            <Plus size={24} />
          </div>
          <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-600">Onboard New Staff</p>
        </button>
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            onClick={() => setIsAddModalOpen(false)}
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-default"
          />
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-slate-50/50">
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Onboard New Staff</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <Trash2 className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="fullName" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Full Name</label>
                  <input
                    id="fullName"
                    required
                    type="text"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                    placeholder="e.g. Rahul Gupta"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="specialization" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Specialization</label>
                  <select
                    id="specialization"
                    value={newStaff.subRole}
                    onChange={(e) => setNewStaff({ ...newStaff, subRole: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  >
                    {STAFF_SUB_ROLES.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Email Address</label>
                  <input
                    id="email"
                    required
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="name@humblx.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Phone Number</label>
                  <input
                    id="phone"
                    required
                    type="tel"
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-2 py-3 bg-primary text-primary-foreground rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all px-8"
                >
                  Confirm Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {filteredStaff.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-400 mb-6 font-black text-4xl">?</div>
          <h3 className="text-xl font-bold text-slate-900">No staff found</h3>
          <p className="text-sm text-slate-500 mt-2">Try adjusting your filters or search query.</p>
          <button onClick={() => { setSearchQuery(''); setStatusFilter('All'); }} className="mt-6 px-6 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-all">
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
};
