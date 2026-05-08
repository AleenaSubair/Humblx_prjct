import { useState, useMemo } from 'react';
import {
  CalendarDays,
  Check,
  X,
  Clock,
  User,
  FileText,
  Filter,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  CalendarRange,
  MessageSquare,
  Search
} from 'lucide-react';
import { useLeaveStore, LeaveApplication } from '../../store/leaveStore';

type FilterTab = 'All' | 'Pending' | 'Approved' | 'Rejected';

export const LeaveManager = () => {
  const { leaves, loading, error, approveLeave, rejectLeave, refreshLeaves } = useLeaveStore();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionModal, setActionModal] = useState<{ leave: LeaveApplication; action: 'approve' | 'reject' } | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [processing, setProcessing] = useState(false);

  const filteredLeaves = useMemo(() => {
    let result = leaves;
    if (activeFilter !== 'All') {
      result = result.filter(l => l.status === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(l =>
        (l.fullName || '').toLowerCase().includes(q) ||
        (l.staffId || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.reason || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [leaves, activeFilter, searchQuery]);

  const stats = useMemo(() => ({
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'Pending').length,
    approved: leaves.filter(l => l.status === 'Approved').length,
    rejected: leaves.filter(l => l.status === 'Rejected').length,
  }), [leaves]);

  const handleAction = async () => {
    if (!actionModal) return;
    setProcessing(true);
    try {
      if (actionModal.action === 'approve') {
        await approveLeave(actionModal.leave._id, adminNote);
      } else {
        await rejectLeave(actionModal.leave._id, adminNote);
      }
    } finally {
      setProcessing(false);
      setActionModal(null);
      setAdminNote('');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  const getDuration = (start: string, end: string) => {
    const diff = Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff === 1 ? '1 day' : `${diff} days`;
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'Pending':
        return {
          bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200',
          icon: Clock, dot: 'bg-amber-500', glow: 'shadow-amber-100'
        };
      case 'Approved':
        return {
          bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200',
          icon: CheckCircle2, dot: 'bg-emerald-500', glow: 'shadow-emerald-100'
        };
      case 'Rejected':
        return {
          bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200',
          icon: XCircle, dot: 'bg-rose-500', glow: 'shadow-rose-100'
        };
      default:
        return {
          bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200',
          icon: AlertCircle, dot: 'bg-slate-500', glow: 'shadow-slate-100'
        };
    }
  };

  const filterTabs: { label: FilterTab; count: number; color: string }[] = [
    { label: 'All', count: stats.total, color: 'bg-slate-100 text-slate-700' },
    { label: 'Pending', count: stats.pending, color: 'bg-amber-100 text-amber-700' },
    { label: 'Approved', count: stats.approved, color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Rejected', count: stats.rejected, color: 'bg-rose-100 text-rose-700' },
  ];

  if (loading && leaves.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading leave applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle size={28} className="text-rose-500" />
          </div>
          <p className="text-slate-900 font-bold">Failed to load leaves</p>
          <p className="text-sm text-slate-500">{error}</p>
          <button onClick={refreshLeaves} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm">
          {filterTabs.map(tab => (
            <button
              key={tab.label}
              onClick={() => setActiveFilter(tab.label)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeFilter === tab.label
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.label}
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black ${
                activeFilter === tab.label
                  ? 'bg-white/20 text-white'
                  : tab.color
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search staff or reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 w-64 shadow-sm"
            />
          </div>
          <button
            onClick={refreshLeaves}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-sm"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Leave Applications Table */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_120px] gap-4 px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
            <User size={12} /> Staff Member
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
            <FileText size={12} /> Reason
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
            <CalendarRange size={12} /> Duration
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
            <CalendarDays size={12} /> Applied On
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
            <Filter size={12} /> Status
          </div>
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] text-center">Actions</div>
        </div>

        {/* Table Body */}
        {filteredLeaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
              <CalendarDays size={28} className="text-slate-300" />
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No leave applications</p>
            <p className="text-slate-300 text-[10px] mt-1">
              {activeFilter !== 'All' ? `No ${activeFilter.toLowerCase()} applications found.` : 'No applications have been submitted yet.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filteredLeaves.map((leave) => {
              const cfg = getStatusConfig(leave.status);
              const StatusIcon = cfg.icon;
              return (
                <div
                  key={leave._id}
                  className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_120px] gap-4 px-6 py-4 hover:bg-slate-50/60 transition-colors items-center group"
                >
                  {/* Staff Info */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0 border border-primary/10">
                      {(leave.fullName || leave.staffId || '??')[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{leave.fullName || 'Unknown'}</p>
                      <p className="text-[10px] text-slate-400 font-medium truncate">
                        {leave.email || `ID: ${leave.staffId}`}
                      </p>
                    </div>
                  </div>

                  {/* Reason */}
                  <div>
                    <p className="text-xs text-slate-700 font-medium line-clamp-2 leading-relaxed">{leave.reason}</p>
                  </div>

                  {/* Duration */}
                  <div>
                    <p className="text-xs font-bold text-slate-900 tracking-tight">
                      {getDuration(leave.startDate, leave.endDate)}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                      {formatDate(leave.startDate)} — {formatDate(leave.endDate)}
                    </p>
                  </div>

                  {/* Applied On */}
                  <div>
                    <p className="text-xs text-slate-600 font-medium">
                      {formatDate(leave.appliedAt)}
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                      <StatusIcon size={12} />
                      {leave.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-center gap-2">
                    {leave.status === 'Pending' ? (
                      <>
                        <button
                          onClick={() => { setActionModal({ leave, action: 'approve' }); setAdminNote(''); }}
                          className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-all border border-emerald-100 hover:border-emerald-200 shadow-sm"
                          title="Approve"
                        >
                          <Check size={14} strokeWidth={3} />
                        </button>
                        <button
                          onClick={() => { setActionModal({ leave, action: 'reject' }); setAdminNote(''); }}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-all border border-rose-100 hover:border-rose-200 shadow-sm"
                          title="Reject"
                        >
                          <X size={14} strokeWidth={3} />
                        </button>
                      </>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Reviewed</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Confirmation Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => !processing && setActionModal(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className={`p-6 ${actionModal.action === 'approve' ? 'bg-gradient-to-r from-emerald-50 to-emerald-25' : 'bg-gradient-to-r from-rose-50 to-rose-25'}`}>
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  actionModal.action === 'approve'
                    ? 'bg-emerald-100 text-emerald-600'
                    : 'bg-rose-100 text-rose-600'
                }`}>
                  {actionModal.action === 'approve'
                    ? <CheckCircle2 size={28} />
                    : <XCircle size={28} />
                  }
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">
                    {actionModal.action === 'approve' ? 'Approve Leave' : 'Reject Leave'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    This action will notify the staff member.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Leave Summary */}
              <div className="bg-slate-50 rounded-2xl p-4 space-y-3 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">Applicant</span>
                  <span className="text-sm font-bold text-slate-900">{actionModal.leave.fullName || actionModal.leave.staffId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">Period</span>
                  <span className="text-sm font-medium text-slate-700">
                    {formatDate(actionModal.leave.startDate)} — {formatDate(actionModal.leave.endDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">Duration</span>
                  <span className="text-sm font-bold text-primary">{getDuration(actionModal.leave.startDate, actionModal.leave.endDate)}</span>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">Reason</span>
                  <p className="text-sm text-slate-700 mt-1 leading-relaxed">{actionModal.leave.reason}</p>
                </div>
              </div>

              {/* Admin Note */}
              <div>
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-2">
                  <MessageSquare size={12} />
                  Admin Note (Optional)
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder={actionModal.action === 'approve'
                    ? 'e.g., Approved. Please ensure handover is completed.'
                    : 'e.g., Rejected due to staffing constraints. Please reapply for different dates.'
                  }
                  rows={3}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 resize-none"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 pb-6 flex items-center gap-3">
              <button
                onClick={() => !processing && setActionModal(null)}
                disabled={processing}
                className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAction}
                disabled={processing}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${
                  actionModal.action === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200'
                    : 'bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-200'
                }`}
              >
                {processing ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {actionModal.action === 'approve' ? <Check size={16} /> : <X size={16} />}
                    {actionModal.action === 'approve' ? 'Approve' : 'Reject'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
