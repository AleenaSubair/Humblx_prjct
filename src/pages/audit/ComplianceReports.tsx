import {
  Calendar,
  Download,
  ExternalLink,
  FileText,
  ShieldCheck
} from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../../utils/cn';

interface Report {
  id: string;
  name: string;
  type: string;
  date: string;
  status: 'ready' | 'generating' | 'expired';
  standard: 'NABH' | 'JCI' | 'Internal';
}

const reports: Report[] = [
  { id: 'REP-001', name: 'Monthly Hygiene Compliance', type: 'Sanitation', date: 'Feb 20, 2026', status: 'ready', standard: 'NABH' },
  { id: 'REP-002', name: 'Asset Maintenance Log', type: 'Engineering', date: 'Feb 15, 2026', status: 'ready', standard: 'JCI' },
  { id: 'REP-003', name: 'Staff Response Time Audit', type: 'Operations', date: 'Feb 01, 2026', status: 'expired', standard: 'Internal' },
  { id: 'REP-004', name: 'OT Sterilization Records', type: 'Clinical', date: 'Today', status: 'generating', standard: 'NABH' },
];

export const ComplianceReports: React.FC = () => {
  const [filter, setFilter] = useState('All');

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Standards Header */}
      <div className="flex flex-col lg:row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            {['All', 'NABH', 'JCI'].map(std => (
              <button
                key={std}
                onClick={() => setFilter(std)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  filter === std ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-slate-500 hover:text-white"
                )}
              >
                {std}
              </button>
            ))}
          </div>
          <div className="flex-1 lg:w-64 relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Filter by Date..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        <button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-blue-500/20 hover:scale-[1.02] transition-all">
          <Plus size={16} /> Generate New Audit
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="p-6 rounded-2xl bg-[#0f172a]/80 border border-white/5 backdrop-blur-xl group hover:border-blue-500/30 transition-all shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -z-10 group-hover:bg-indigo-500/10 transition-colors" />

            <div className="flex justify-between items-start mb-6">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-400 group-hover:scale-110 transition-transform">
                <FileText size={24} />
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={cn(
                  "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                  report.standard === 'NABH' ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" :
                    report.standard === 'JCI' ? "text-blue-400 border-blue-500/20 bg-blue-500/10" :
                      "text-slate-500 border-white/10 bg-white/5"
                )}>
                  {report.standard} Certified
                </span>
                <span className={cn(
                  "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm",
                  report.status === 'ready' ? "bg-emerald-500 text-white" :
                    report.status === 'generating' ? "bg-amber-500 text-white animate-pulse" : "bg-slate-700 text-slate-400"
                )}>
                  {report.status === 'generating' && <div className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />}
                  {report.status}
                </span>
              </div>
            </div>

            <h3 className="font-bold text-slate-200 text-lg mb-1">{report.name}</h3>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6">{report.type} Report</p>

            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
              <div>
                <p className="text-[8px] text-slate-500 uppercase font-black tracking-widest mb-1">Generated On</p>
                <div className="flex items-center gap-2 text-slate-300">
                  <Calendar size={12} className="text-slate-600" />
                  <span className="text-xs font-bold">{report.date}</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-black text-slate-300 uppercase tracking-widest transition-all">
                  <Download size={14} /> Export PDF
                </button>
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-all">
                  <ExternalLink size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Compliance Health Card */}
      <div className="mt-4 p-8 rounded-3xl bg-gradient-to-br from-indigo-600/20 to-blue-600/20 border border-white/10 backdrop-blur-2xl shadow-2xl relative overflow-hidden group">
        <div className="absolute top-[-50%] right-[-10%] w-[400px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full -z-10" />

        <div className="flex flex-col md:row items-center gap-8">
          <div className="w-24 h-24 rounded-full border-4 border-emerald-500/30 flex items-center justify-center relative">
            <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-[spin_3s_linear_infinite]" />
            <span className="text-2xl font-black text-white">96%</span>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center md:justify-start gap-3">
              <ShieldCheck className="text-emerald-400" /> Compliance Readiness High
            </h3>
            <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
              You are currently meeting 96% of the mandatory NABH 5th edition requirements. All critical hygiene protocols are verified for the current shift.
            </p>
          </div>
          <button className="px-8 py-3 rounded-xl bg-white text-slate-900 text-xs font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-slate-200 transition-all">
            Run Full Audit
          </button>
        </div>
      </div>
    </div>
  );
};

const Plus = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);
