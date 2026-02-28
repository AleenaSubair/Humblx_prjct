import {
  Copy,
  Download,
  Grid,
  History,
  Plus,
  Printer,
  QrCode,
  Search
} from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../../utils/cn';

const categories = ['All', 'Rooms', 'Assets', 'Equipment', 'Staff'];

const qrCodes = [
  { id: 'QR-101', name: 'Room 101 - Ward A', category: 'Rooms', lastScanned: '10m ago', scans: 42, status: 'active' },
  { id: 'QR-102', name: 'Ventilator - V204', category: 'Equipment', lastScanned: '2h ago', scans: 156, status: 'active' },
  { id: 'QR-103', name: 'Defibrillator - D02', category: 'Equipment', lastScanned: 'Never', scans: 0, status: 'pending' },
  { id: 'QR-104', name: 'Cleaning Cart #4', category: 'Assets', lastScanned: '3h ago', scans: 89, status: 'active' },
];

export const QRStudio: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                activeCategory === cat
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search codes..."
              className="pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all w-full md:w-64"
            />
          </div>
          <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all">
            <Plus size={16} /> Generate New
          </button>
        </div>
      </div>

      {/* QR Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {qrCodes.map((qr) => (
          <div key={qr.id} className="group relative rounded-2xl bg-[#0f172a]/80 border border-white/5 p-6 backdrop-blur-xl hover:border-blue-500/30 transition-all overflow-hidden shadow-2xl">
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -z-10 group-hover:bg-blue-500/10 transition-colors" />

            <div className="flex flex-col items-center text-center">
              <div className="relative p-3 bg-white rounded-xl mb-6 shadow-2xl group-hover:scale-105 transition-transform duration-500">
                <QrCode size={100} className="text-slate-900" />
                <div className="absolute inset-0 border-[6px] border-white rounded-xl" />
              </div>

              <h3 className="font-bold text-slate-200 mb-1">{qr.name}</h3>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-4">{qr.category}</p>

              <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-white/5">
                <div className="text-left">
                  <p className="text-[8px] text-slate-500 uppercase font-bold">Total Scans</p>
                  <p className="text-sm font-bold text-white">{qr.scans}</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] text-slate-500 uppercase font-bold">Last Active</p>
                  <p className="text-[10px] font-bold text-blue-400">{qr.lastScanned}</p>
                </div>
              </div>

              {/* Hover Actions */}
              <div className="absolute inset-0 bg-[#0f172a]/95 flex flex-col items-center justify-center gap-3 p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-xs font-bold text-slate-400 mb-2">{qr.id}</p>
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button className="flex items-center justify-center gap-2 py-2 rounded-lg bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 transition-colors">
                    <Download size={14} /> Download
                  </button>
                  <button className="flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">
                    <Printer size={14} /> Print
                  </button>
                  <button className="flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">
                    <Copy size={14} /> Copy Link
                  </button>
                  <button className="flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">
                    <History size={14} /> Log
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Status Footer */}
      <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">1,240 Active Codes</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">12 Pending Verification</span>
          </div>
        </div>
        <button className="text-[10px] font-bold text-blue-400 hover:text-blue-300 uppercase tracking-tighter flex items-center gap-1.5">
          <Grid size={12} /> Manage Templates
        </button>
      </div>
    </div>
  );
};
