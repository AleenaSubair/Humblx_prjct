import {
  Calendar,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Ticket,
  Users,
  LogOut,
  Settings as SettingsIcon,
  BellRing
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

import { useUIStore } from '../../store/uiStore.tsx';
import { cn } from '../../utils/cn';

const NavItem = ({ icon: Icon, label, active = false, onClick }: any) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group w-full",
      active
        ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
        : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
    )}
  >
    <Icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", active && "text-primary")} />
    {label && <span className="font-medium whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>}
  </button>
);

export const Sidebar = () => {
  const { isSidebarOpen, toggleSidebar, activeSection, setActiveSection, setActiveTab } = useUIStore();
  const { logout } = useAuth();


  const navGroups = [
    { 
      title: "Home",
      items: [
        { icon: LayoutDashboard, label: "Dashboard" },
      ]
    },
    {
      title: "Visibility",
      items: [
        { icon: Users, label: "Staff Directory" },
      ]
    },
    {
      title: "Execution",
      items: [
        { icon: Calendar, label: "Shift Scheduler" },
        { icon: ClipboardCheck, label: "Checklist Manager" },
        { icon: BellRing, label: "Tasks & Requests" },
        { icon: CalendarCheck, label: "Leave Manager" },
      ]
    },
    {
      title: "Inventory",
      items: [
        { icon: Package, label: "Assets" },
        { icon: ShieldCheck, label: "Consumables" },
      ]
    },
    {
      title: "Account",
      items: [
        { icon: SettingsIcon, label: "Settings" }
      ]
    }
  ];

  return (
    <aside className={cn(
      "h-screen bg-card border-r border-border transition-all duration-300 ease-in-out flex flex-col z-50",
      isSidebarOpen ? "w-72" : "w-20"
    )}>
      {/* Header / Logo */}
      <div className="p-6 flex items-center justify-between">
        <div className={cn("flex items-center gap-3 transition-opacity duration-300 overflow-hidden", !isSidebarOpen && "opacity-0 w-0")}>
          <div className="flex-shrink-0 w-6 h-6 bg-black rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white font-bold">H</span>
          </div>
          <span className="text-sm font-bold text-foreground whitespace-nowrap tracking-tight">
            Humbl<span className="text-red-500">x</span>
            <span className="text-blue-500"> Housekeeping</span>
          </span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
        >
          {isSidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      {/* Nav Items */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-8 scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-2">
            {isSidebarOpen && (
              <h3 className="px-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                {group.title}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavItem
                  key={item.label}
                  icon={item.icon}
                  label={isSidebarOpen ? item.label : ""}
                  active={activeSection === item.label}
                  onClick={() => {
                    setActiveSection(item.label);
                    if (item.label === 'Settings') setActiveTab('General');
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer - Only Toggle or empty */}
      {!isSidebarOpen && (
        <div className="p-4 border-t border-border flex justify-center">
           <button onClick={toggleSidebar} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
             <ChevronRight size={20} />
           </button>
        </div>
      )}
    </aside>
  );
};