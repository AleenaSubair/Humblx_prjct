import { Bell, Command, Search, Settings, User } from 'lucide-react';
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="h-16 border-b border-white/5 bg-[#0f172a]/30 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search staff, rooms, assets..."
            className="block w-full pl-10 pr-12 py-2 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all duration-200"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <kbd className="hidden sm:inline-flex items-center gap-1 h-5 select-none rounded border border-white/10 bg-white/5 px-1.5 font-mono text-[10px] font-medium text-slate-500 opacity-100">
              <Command size={10} /> K
            </kbd>
          </div>
        </div>
      </div>

      {/* Stats & Actions */}
      <div className="flex items-center gap-6">
        {/* Hospital Health */}
        <div className="hidden md:flex flex-col items-end mr-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Hospital Health</span>
            <span className="text-sm font-bold text-green-400">98.2%</span>
          </div>
          <div className="w-32 h-1 bg-white/5 rounded-full mt-1 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-green-500 w-[98.2%] shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
          </div>
        </div>

        {/* Notifications */}
        <div className="flex items-center gap-3">
          <button className="relative p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200 group">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0f172a] group-hover:animate-ping" />
          </button>

          <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200">
            <Settings size={20} />
          </button>
        </div>

        {/* User Profile */}
        <div className="h-8 w-[1px] bg-white/10 mx-2" />

        <button className="flex items-center gap-3 pl-2 pr-1 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full transition-all duration-200 group">
          <div className="flex flex-col items-end mr-1 text-right">
            <span className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">Dr. Hima</span>
            <span className="text-[10px] text-slate-500 font-medium lowercase">Chief Administrator</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-600 border border-white/20 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <User size={18} className="text-white" />
          </div>
        </button>
      </div>
    </header>
  );
};
