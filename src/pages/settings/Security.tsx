import React, { useState } from 'react';
import { Shield, Key, Lock, CheckCircle2, AlertTriangle, ShieldAlert, Monitor, Globe, History } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

export const Security = () => {
  const { user, changePassword } = useAuth();
  
  // State for Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    
    setIsChanging(true);
    setMessage(null);
    
    const result = await changePassword(currentPassword, newPassword);
    
    setIsChanging(false);
    if (result.success) {
      setMessage({ type: 'success', text: 'Password updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setMessage(null), 5000);
    } else {
      setMessage({ type: 'error', text: result.message || 'Failed to change password' });
    }
  };

  const securityStats = [
    { label: 'Security Score', value: 'Excellent', color: 'text-emerald-500', icon: Shield },
    { label: 'Login Alerts', value: 'Enabled', color: 'text-emerald-500', icon: CheckCircle2 },
    { label: '2FA Status', value: 'Disabled', color: 'text-slate-400', icon: ShieldAlert },
  ];

  const recentSessions = [
    { device: 'Chromium / Windows 11', location: 'Mumbai, India', time: 'Active Now', current: true },
    { device: 'Safari / iPhone 15 Pro', location: 'Delhi, India', time: '2 hours ago', current: false },
    { device: 'Firefox / MacOS', location: 'Bangalore, India', time: 'Yesterday', current: false },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Security Action Center */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-[32px] p-8 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl rounded-full -mr-32 -mt-32" />
            
            <div className="flex items-center gap-6 mb-10 relative">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform duration-500">
                <Lock size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Security Credentials</h3>
                <p className="text-sm text-slate-500 font-medium">Keep your account protected with a strong password.</p>
              </div>
            </div>

            {message && (
              <div className={cn(
                "mb-8 p-4 rounded-2xl flex items-center gap-4 animate-in slide-in-from-top-4 duration-300",
                message.type === 'success' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
              )}>
                {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
                <p className="text-sm font-bold uppercase tracking-tight">{message.text}</p>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-6 relative">
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Current Password</label>
                  <div className="relative group/input">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-primary transition-colors" size={18} />
                    <input
                      required
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                      placeholder="Enter current password"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">New Password</label>
                    <div className="relative group/input">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-primary transition-colors" size={18} />
                      <input
                        required
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                        placeholder="Min. 8 characters"
                        minLength={8}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Confirm New Password</label>
                    <div className="relative group/input">
                      <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-primary transition-colors" size={18} />
                      <input
                        required
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                        placeholder="Confirm new password"
                        minLength={8}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isChanging}
                  className="w-full md:w-auto px-10 py-4 bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] rounded-[20px] shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                >
                  {isChanging ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock size={16} />
                      Update Password Securely
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Secure Account / Session Management */}
          <div className="bg-white border border-border rounded-[32px] overflow-hidden shadow-sm">
            <div className="px-8 py-6 border-b border-border bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Active Sessions</h3>
                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">Devices currently logged into your account</p>
              </div>
              <button 
                onClick={() => alert('Sign out from other devices? (Simulated Action)')}
                className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-600 transition-colors"
              >
                Sign out all other devices
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recentSessions.map((session, i) => (
                <div key={i} className="p-6 flex items-center justify-between group hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                      session.current ? "bg-emerald-50 text-emerald-500" : "bg-slate-100 text-slate-400"
                    )}>
                      {session.device.includes('iPhone') ? <Monitor size={20} className="md:hidden" /> : <Monitor size={20} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">{session.device}</h4>
                        {session.current && (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[8px] font-black uppercase tracking-tighter">Current Session</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Globe size={10} /> {session.location}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 text-indigo-500/70">
                          <History size={10} /> {session.time}
                        </span>
                      </div>
                    </div>
                  </div>
                  {!session.current && (
                    <button className="p-3 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all">
                      <Lock size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Health Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-3xl rounded-full group-hover:bg-indigo-500/40 transition-all duration-700" />
            
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-indigo-400">
                <Shield size={20} />
              </div>
              <h3 className="text-sm font-black tracking-widest uppercase">Security Health</h3>
            </div>

            <div className="space-y-6 relative">
              {securityStats.map((stat, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group/stat hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-3">
                    <stat.icon size={18} className="text-slate-500 group-hover/stat:text-white transition-colors" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
                  </div>
                  <span className={cn("text-xs font-black uppercase tracking-tight", stat.color)}>{stat.value}</span>
                </div>
              ))}

              <div className="pt-4 border-t border-white/10 mt-6">
                <div className="flex items-center gap-2 text-rose-400 mb-4 px-2">
                  <AlertTriangle size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Recommended Action</span>
                </div>
                <button className="w-full py-4 rounded-[20px] bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-900/20 active:scale-95">
                  Enable Two-Factor Auth
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-primary rounded-[32px] p-8 text-white">
            <h4 className="font-black text-lg mb-2">Secure Account Pro</h4>
            <p className="text-white/70 text-sm font-medium mb-6">Unlock advanced auditing and real-time security alerts for your administrative profile.</p>
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Next Security Scan</p>
              <div className="flex items-center justify-between">
                <span className="text-xl font-black">In 4 hours</span>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <History size={14} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
