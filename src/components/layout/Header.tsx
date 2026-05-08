import { User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUIStore } from '../../store/uiStore.tsx';

export const Header = () => {
  const { user } = useAuth();
  const { setActiveSection, setActiveTab } = useUIStore();

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-end">
      {/* Stats & Actions */}
      <div className="flex items-center gap-6">
        {/* Department Efficiency */}
        <div className="hidden md:flex flex-col items-end mr-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">HK Efficiency</span>
            <span className="text-sm font-bold text-emerald-500">98.2%</span>
          </div>
          <div className="w-32 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-emerald-500 w-[98.2%] shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
          </div>
        </div>


        {/* User Profile */}
        <div className="h-8 w-[1px] bg-border mx-2" />

        <button 
          onClick={() => setActiveSection('Profile')}
          className="flex items-center gap-3 pl-2 pr-1 py-1 bg-slate-50 border border-border rounded-full hover:bg-slate-100 transition-colors group"
        >
          <div className="flex flex-col items-end mr-1 text-right">
            <span className="text-xs font-bold text-slate-900">
              {user?.name}
            </span>
            <span className="text-[10px] text-slate-500 font-medium capitalize">
              {user?.role} Admin
            </span>
          </div>
          <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm bg-primary group-hover:scale-110 transition-transform">
            <UserIcon size={18} className="text-white" />
          </div>
        </button>
      </div>
    </header>
  );
};
