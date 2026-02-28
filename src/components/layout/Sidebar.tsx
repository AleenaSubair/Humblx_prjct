import {
  Activity,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  Package,
  QrCode,
  ShieldCheck,
  Ticket,
  Users
} from 'lucide-react';
import React from 'react';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../utils/cn';

const NavItem = ({ icon: Icon, label, active = false, onClick }: any) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group w-full",
      active
        ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.1)]"
        : "text-slate-400 hover:text-white hover:bg-white/5"
    )}
  >
    <Icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", active && "text-blue-400")} />
    {label && <span className="font-medium whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>}
  </button>
);

export const Sidebar: React.FC = () => {
  const { isSidebarOpen, toggleSidebar, activeSection, setActiveSection } = useUIStore();

  const navGroups = [
    {
      title: "Navigation",
      items: [
        { icon: LayoutDashboard, label: "Dashboard" },
      ]
    },
    {
      title: "Visibility",
      items: [
        { icon: Map, label: "Operations Map" },
        { icon: Users, label: "Staff Tracking" },
        { icon: Users, label: "Staff Directory" },
        { icon: Activity, label: "Incident Feed" },
      ]
    },
    {
      title: "Execution",
      items: [
        { icon: Calendar, label: "Smart Scheduler" },
        { icon: Ticket, label: "Ticket Manager" },
        { icon: ClipboardCheck, label: "Checklist Manager" },
        { icon: QrCode, label: "QR Studio" },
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
      title: "Accountability",
      items: [
        { icon: FileText, label: "Compliance" },
        { icon: BarChart3, label: "Analytics" },
      ]
    }
  ];

  return (
    <aside className={cn(
      "h-screen bg-[#0f172a]/50 backdrop-blur-xl border-r border-white/5 transition-all duration-300 ease-in-out flex flex-col z-50",
      isSidebarOpen ? "w-72" : "w-20"
    )}>
      {/* Header / Logo */}
      <div className="p-6 flex items-center justify-between">
        <div className={cn("flex items-center gap-3 transition-opacity duration-300 overflow-hidden", !isSidebarOpen && "opacity-0 w-0")}>
          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold">H</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent whitespace-nowrap">
            Humblx Suite
          </span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
        >
          {isSidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      {/* Nav Items */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-8 scrollbar-hide">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-2">
            {isSidebarOpen && (
              <h3 className="px-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                {group.title}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item, i) => (
                <NavItem
                  key={i}
                  icon={item.icon}
                  label={isSidebarOpen ? item.label : ""}
                  active={activeSection === item.label}
                  onClick={() => setActiveSection(item.label)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/5">
        <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all duration-200 w-full group overflow-hidden">
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {isSidebarOpen && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
};