import React, { useState } from 'react';
import { User, Shield, Bell, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

export const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    
    const result = await updateUser(editName, editEmail);
    
    setIsSaving(false);
    if (result.success) {
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } else {
      setMessage({ type: 'error', text: result.message || 'Failed to update profile' });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-[32px] p-8 shadow-sm relative overflow-hidden group h-full flex flex-col justify-center">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl rounded-full -mr-32 -mt-32" />
            
            {message && (
              <div className={cn(
                "absolute top-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest animate-in slide-in-from-top-4 duration-300 z-10 shadow-lg",
                message.type === 'success' ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
              )}>
                {message.text}
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSave} className="relative space-y-6 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-24 h-24 rounded-[32px] bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <User size={48} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h3>
                    <p className="text-sm text-slate-500 font-medium">Update your public identification details.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Full Name</label>
                    <input
                      required
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Email Address</label>
                    <input
                      required
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 py-4 bg-primary text-white font-black uppercase tracking-widest text-[10px] rounded-[20px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                  >
                    {isSaving ? 'Updating...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditName(user?.name || '');
                      setEditEmail(user?.email || '');
                    }}
                    className="px-8 py-4 bg-slate-100 text-slate-500 font-black uppercase tracking-widest text-[10px] rounded-[20px] hover:bg-slate-200 transition-all border border-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col md:flex-row items-center gap-8 relative animate-in fade-in duration-500">
                <div className="w-40 h-40 rounded-[48px] bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <User size={80} />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-2">Authenticated Profile</p>
                      <h3 className="text-4xl font-black text-slate-900 tracking-tight mb-2">{user?.name || 'User'}</h3>
                    </div>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-6 py-3 rounded-2xl bg-white border border-border shadow-sm text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-slate-50 hover:border-primary/30 transition-all active:scale-95"
                    >
                      Edit Profile
                    </button>
                  </div>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-6">
                     <div className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-2">
                       <Shield size={14} /> {user?.role || 'Staff'} Admin
                     </div>
                     <div className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-2">
                       <Bell size={14} /> Active Session
                     </div>
                  </div>
                  <p className="text-sm text-slate-500 font-medium mt-6">Email: {user?.email}</p>
                </div>
              </div>
            )}
          </div>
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
        </div>
      </div>
    </div>
  );
};
