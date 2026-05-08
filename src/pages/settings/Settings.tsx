import React from 'react';
import { LogOut, User, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { useUIStore } from '../../store/uiStore.tsx';

export const Settings = () => {
  const { logout } = useAuth();
  const { setActiveSection } = useUIStore();

  const settingsGroups = [
    {
      title: "Account Settings",
      items: [
        { 
          icon: User, 
          label: "Profile Information", 
          description: "Update your name and personal details",
          action: () => setActiveSection('Profile')
        },

        { 
          icon: Shield, 
          label: "Security", 
          description: "Change your password and secure your account",
          action: () => setActiveSection('Security')
        },
      ]
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {settingsGroups.map((group) => (
            <div key={group.title} className="bg-card border border-border rounded-[32px] overflow-hidden shadow-sm">
              <div className="px-8 py-6 border-b border-border bg-slate-50/50">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">{group.title}</h3>
              </div>
              <div className="divide-y divide-border">
                {group.items.map((item: any) => (
                  <div 
                    key={item.label} 
                    onClick={() => {
                      if (item.action) item.action();
                    }}
                    className={cn(
                      "p-6 flex items-center justify-between group transition-colors",
                      item.disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-50/50 cursor-pointer"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:shadow-md transition-all">
                        <item.icon size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{item.label}</h4>
                        <p className="text-sm text-slate-500 font-medium">{item.description}</p>
                      </div>
                    </div>
                    {!item.disabled && (
                      <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-slate-400 group-hover:border-primary group-hover:text-primary transition-all">
                        <Shield size={14} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="bg-rose-50 border border-rose-100 rounded-[32px] p-8 shadow-sm flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-rose-500 shadow-sm mb-6">
              <LogOut size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2">End Session</h3>
            <p className="text-sm text-slate-500 font-medium mb-8">Ready to leave? Sign out to secure your account until your next shift.</p>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-[20px] bg-rose-600 text-white font-black uppercase tracking-widest text-[10px] hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 active:scale-95"
            >
              <LogOut size={18} />
              Sign Out Now
            </button>
          </div>

          <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full" />
            <h3 className="text-lg font-black tracking-tight mb-2">Help Desk</h3>
            <p className="text-slate-400 text-sm font-medium mb-6">Need assistance? Contact support team.</p>
            <div className="space-y-4">
              <a 
                href="mailto:support@humblx.com?subject=Support Request - Humblx Housekeeping"
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 no-underline text-center"
              >
                <LogOut size={16} className="rotate-180" />
                Open Email App
              </a>
              
              <div className="pt-4 border-t border-white/5 text-center">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Direct Support Email</p>
                <div className="flex items-center justify-between bg-white/5 rounded-xl p-3 border border-white/10 group/email">
                  <span className="text-sm font-medium text-slate-300">support@humblx.com</span>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText('support@humblx.com');
                      alert('Email copied to clipboard!');
                    }}
                    className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                  >
                    <Shield size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
