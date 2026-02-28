import {
  Activity,
  ChevronRight,
  Clock,
  FileText,
  History,
  Package,
  Plus,
  Search,
  ShieldAlert
} from 'lucide-react';
import React from 'react';
import { cn } from '../../utils/cn';

interface Asset {
  id: string;
  name: string;
  category: string;
  location: string;
  status: 'operational' | 'maintenance' | 'offline' | 'decommissioned';
  purchaseDate: string;
  warrantyUntil: string;
  lastService: string;
}

const assets: Asset[] = [
  {
    id: 'AST-9021',
    name: 'MRI Scanner Sigma-5',
    category: 'Radiology',
    location: 'Ground Floor - Room 002',
    status: 'operational',
    purchaseDate: '2023-05-12',
    warrantyUntil: '2028-05-12',
    lastService: 'Feb 10, 2026'
  },
  {
    id: 'AST-4432',
    name: 'Patient Monitor Pro',
    category: 'ICU',
    location: 'Ward B - ICU-1',
    status: 'maintenance',
    purchaseDate: '2025-01-20',
    warrantyUntil: '2027-01-20',
    lastService: 'Yesterday'
  },
  {
    id: 'AST-1108',
    name: 'Ventilator Flow-X',
    category: 'Critical Care',
    location: 'Mobile Unit 4',
    status: 'operational',
    purchaseDate: '2024-11-05',
    warrantyUntil: '2026-11-05',
    lastService: 'Jan 15, 2026'
  }
];

const statusColors = {
  operational: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  maintenance: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  offline: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  decommissioned: 'text-slate-500 bg-slate-500/10 border-slate-500/20'
};

export const AssetTracker: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search assets by ID, name, or serial..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
        <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all">
          <Plus size={16} /> Register Asset
        </button>
      </div>

      {/* Asset Table */}
      <div className="flex-1 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/2">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Asset Detail</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Department</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Location</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Next Service</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-white/2 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 group-hover:scale-110 transition-transform">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-200">{asset.name}</p>
                        <p className="text-[10px] font-mono text-slate-500">{asset.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-slate-400 font-medium">{asset.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-slate-400 font-medium">{asset.location}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest border",
                      statusColors[asset.status]
                    )}>
                      {asset.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Clock size={12} className="text-slate-500" />
                      <span className="text-xs text-slate-400">{asset.lastService}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-blue-400 transition-all">
                        <History size={16} />
                      </button>
                      <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-blue-400 transition-all">
                        <FileText size={16} />
                      </button>
                      <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Assets</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-white">4,821</span>
            <span className="text-[10px] text-blue-400 font-bold mb-1">↑ 2.1%</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">In Maintenance</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-amber-500">12</span>
            <span className="text-[10px] text-slate-500 font-bold mb-1">4 CRITICAL</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Offline</p>
          <div className="flex items-end gap-2 text-rose-500">
            <span className="text-2xl font-bold">3</span>
            <ShieldAlert size={16} className="mb-1" />
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Up-time</p>
          <div className="flex items-end gap-2 text-emerald-500">
            <span className="text-2xl font-bold">99.2%</span>
            <Activity size={16} className="mb-1" />
          </div>
        </div>
      </div>
    </div>
  );
};
