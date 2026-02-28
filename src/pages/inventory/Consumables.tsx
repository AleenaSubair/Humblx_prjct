import {
  AlertTriangle,
  ArrowRight,
  Filter,
  Package,
  Plus,
  Search,
  ShoppingCart,
  TrendingDown
} from 'lucide-react';
import React from 'react';
import { cn } from '../../utils/cn';

interface Consumable {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  threshold: number;
  status: 'optimal' | 'low' | 'critical';
}

const stock: Consumable[] = [
  { id: 'CON-001', name: 'Surgical Masks (Box-50)', category: 'PPE', stock: 120, unit: 'Boxes', threshold: 50, status: 'optimal' },
  { id: 'CON-002', name: 'Hand Sanitizer (5L)', category: 'Janitorial', stock: 8, unit: 'Gallons', threshold: 10, status: 'low' },
  { id: 'CON-003', name: 'Nitrile Gloves (M)', category: 'PPE', stock: 15, unit: 'Boxes', threshold: 20, status: 'critical' },
  { id: 'CON-004', name: 'Surface Disinfectant', category: 'Janitorial', stock: 45, unit: 'Bottles', threshold: 30, status: 'optimal' },
  { id: 'CON-005', name: 'Paper Towels (Rolls)', category: 'Consumables', stock: 200, unit: 'Units', threshold: 100, status: 'optimal' },
];

export const Consumables: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Alerts Header */}
      <div className="flex flex-col md:row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest">
            <Filter size={14} /> Filter
          </button>
          <div className="relative flex-1 md:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search supplies..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
            <AlertTriangle size={14} className="animate-pulse" />
            2 Critical Shortages
          </div>
          <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all">
            <ShoppingCart size={16} /> Order Supplies
          </button>
        </div>
      </div>

      {/* Grid of Supply Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {stock.map((item) => (
          <div key={item.id} className="p-6 rounded-2xl bg-[#0f172a]/80 border border-white/5 backdrop-blur-xl relative overflow-hidden group hover:border-blue-500/30 transition-all shadow-2xl">
            {/* Status light */}
            <div className={cn(
              "absolute top-0 right-0 w-24 h-24 blur-3xl rounded-full -z-10 opacity-20",
              item.status === 'optimal' ? "bg-emerald-500" : item.status === 'low' ? "bg-amber-500" : "bg-rose-500"
            )} />

            <div className="flex justify-between items-start mb-6">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-400 group-hover:scale-110 transition-transform">
                <Package size={24} />
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
                item.status === 'optimal' ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" :
                  item.status === 'low' ? "text-amber-400 border-amber-500/20 bg-amber-500/10" :
                    "text-rose-400 border-rose-500/20 bg-rose-500/10"
              )}>
                {item.status}
              </span>
            </div>

            <h3 className="font-bold text-slate-200 text-lg mb-1">{item.name}</h3>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6">{item.category}</p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1.5 uppercase tracking-tighter">
                  <span className="text-slate-500">Current Stock</span>
                  <span className={cn(
                    item.status === 'optimal' ? "text-white" : "text-amber-400"
                  )}>{item.stock} {item.unit}</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full transition-all duration-1000",
                      item.status === 'optimal' ? "bg-emerald-500" : item.status === 'low' ? "bg-amber-500" : "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
                    )}
                    style={{ width: `${Math.min((item.stock / item.threshold) * 50, 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center gap-1.5">
                  <TrendingDown size={14} className="text-slate-500" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">-12% this week</span>
                </div>
                <button className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-1 hover:text-white transition-colors">
                  Details <ArrowRight size={10} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Quick Add Placeholder */}
        <div className="p-6 rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-white/2 transition-colors">
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:scale-110 transition-transform">
            <Plus size={24} />
          </div>
          <p className="mt-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Add New Inventory</p>
        </div>
      </div>
    </div>
  );
};
