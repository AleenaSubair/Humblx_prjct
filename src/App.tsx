import { DashboardLayout } from './components/layout/DashboardLayout';
import { ChecklistManager } from './pages/execution/ChecklistManager';
import { SmartScheduler } from './pages/execution/ShiftScheduler';
import { TicketKanban } from './pages/execution/TicketKanban';
import { LeaveManager } from './pages/execution/LeaveManager';
import { AssetTracker } from './pages/inventory/AssetTracker';
import { Consumables } from './pages/inventory/Consumables';
import { Settings } from './pages/settings/Settings';
import { Profile } from './pages/settings/Profile';
import { Security } from './pages/settings/Security';
import { TaskControlCenter } from './pages/execution/TaskControlCenter';
import { ServiceRequestManager } from './pages/execution/ServiceRequestManager';


// Visibility
import { AlertCircle, CheckCircle2, MapPin, User, Zap } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { StaffDirectory } from './pages/visibility/StaffDirectory';
import { useShiftStore } from './store/shiftStore.tsx';
import { useStaffStore } from './store/staffStore.tsx';
import { useTicketStore } from './store/ticketStore.tsx';
import { useUIStore } from './store/uiStore.tsx';

// Auth
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';

function DashboardHome() {
  const { tickets } = useTicketStore();
  const { staffMembers } = useStaffStore();
  const { shifts } = useShiftStore();
  const { setActiveSection } = useUIStore();

  const priorityTickets = useMemo(() => {
    return tickets
      .filter(t => t.status !== 'verified' && (t.priority === 'critical' || t.priority === 'high'))
      .slice(0, 3);
  }, [tickets]);

  const onDutyStaff = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = days[new Date().getDay()];

    const scheduledToday = new Set(
      shifts
        .filter(s => s.day === currentDay)
        .map(s => s.name)
    );

    return staffMembers.filter(staff => {
      const isScheduled = scheduledToday.has(staff.name);
      const isActive = staff.status === 'active' || staff.status === 'busy';
      return isScheduled && isActive;
    });
  }, [staffMembers, shifts]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-1">Central Housekeeping</p>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Control Center
          </h1>
          <p className="text-slate-500 mt-2 text-sm font-medium">
            Overview of priority alerts, active staff, and operational efficiency.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-2 pr-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Health</p>
            <p className="text-sm font-bold text-slate-900 tracking-tight">Optimal Performance</p>
          </div>
        </div>
      </header>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm hover:border-primary/30 hover:shadow-md transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full" />
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Active Load</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-black text-slate-900 tracking-tighter">{tickets.filter(t => t.status !== 'verified').length}</span>
            <span className="text-[10px] px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-black tracking-tight border border-emerald-100 uppercase">Live Tickets</span>
          </div>
          
        </div>

        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm hover:border-amber-500/30 hover:shadow-md transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full" />
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Total Coverage</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-black text-slate-900 tracking-tighter">
              {staffMembers.length > 0 ? Math.round((onDutyStaff.length / staffMembers.length) * 100) : 0}%
            </span>
            <span className="text-[10px] px-2 py-1 rounded-lg bg-amber-50 text-amber-700 font-black tracking-tight border border-amber-100 uppercase">Shift Status</span>
          </div>
        
        </div>

        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm hover:border-emerald-500/30 hover:shadow-md transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full" />
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Staff Presence</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-black text-slate-900 tracking-tighter">{onDutyStaff.length}</span>
            <span className="text-[10px] px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-black tracking-tight border border-emerald-100 uppercase">On-Duty NOW</span>
          </div>
        </div>
      </div>

      {/* Dashboard Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Priority Alerts */}
        <div className="rounded-3xl bg-white border border-border shadow-sm overflow-hidden flex flex-col p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle size={20} />
              </div>
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Priority Alerts</h3>
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{priorityTickets.length} Critical</span>
          </div>

          <div className="flex-1 space-y-4">
            {priorityTickets.length > 0 ? (
              priorityTickets.map(ticket => (
                <div
                  key={ticket.id}
                  onClick={() => setActiveSection('Tasks & Requests')}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-rose-200 transition-all group cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-rose-600 transition-colors">{ticket.title}</h4>
                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 uppercase tracking-tighter">Emergency</span>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} className="text-slate-400" />
                      {ticket.room}
                    </div>
                    <div className="flex items-center gap-1 font-black text-indigo-500">
                      <Zap size={12} />
                      {ticket.targetRole}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-3xl">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">All Clear</p>
                <p className="text-slate-300 text-[10px] mt-1">No critical tickets pending.</p>
              </div>
            )}
          </div>
        </div>

        {/* Staff Attendance Compliance */}
        <div className="rounded-3xl bg-white border border-border shadow-sm overflow-hidden flex flex-col p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <User size={20} />
              </div>
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Attendance Compliance</h3>
            </div>
          </div>

          <div className="flex-1 space-y-6">
            {/* On-Duty (Scheduled & Active) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Live On-Duty Staff</span>
                <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[9px] font-black">{onDutyStaff.length}</span>
              </div>
              <div className="space-y-2">
                {onDutyStaff.map(staff => (
                  <div key={staff.id} className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/30 border border-emerald-100/50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                        <User size={16} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{staff.name}</h4>
                        <p className="text-[8px] text-emerald-600 font-bold uppercase tracking-tighter">{staff.subRole}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm" />
                      <span className="text-[8px] font-black text-emerald-600 uppercase">On-Duty</span>
                    </div>
                  </div>
                ))}
                {onDutyStaff.length === 0 && (
                  <p className="text-[10px] text-slate-400 italic text-center py-2">No on-duty staff present.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, description }: { title: string, description: string }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-bold text-slate-900">
        {title}
      </h1>
      <p className="text-slate-500 mt-1 text-sm font-medium">
        {description}
      </p>
    </header>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const { activeSection } = useUIStore();
  const [currentHash, setCurrentHash] = useState(window.location.hash);

  useEffect(() => {
    const handleHashChange = () => setCurrentHash(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return currentHash === '#signup' ? <Signup /> : <Login />;
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'Dashboard':
        return <DashboardHome />;
      case 'Staff Directory':
        return (
          <div className="space-y-6">
            <SectionHeader title="Staff Directory" description="Complete searchable database of all hospital staff by department." />
            <StaffDirectory />
          </div>
        );
      case 'Shift Scheduler':
        return (
          <div className="space-y-6">
            <SectionHeader title="Shift Scheduler" description="AI-assisted shift planning and staff allocation." />
            <SmartScheduler />
          </div>
        );
      case 'Tasks & Requests':
        return (
          <div className="space-y-6">
            <SectionHeader title="Tasks & Requests" description="Manage department tasks and service requests." />
            <TaskControlCenter />
          </div>
        );
      case 'Checklist Manager':
        return (
          <div className="space-y-6">
            <SectionHeader title="Checklist Manager" description="Digitalize and manage housekeeping & maintenance check-logs." />
            <ChecklistManager />
          </div>
        );
      case 'Leave Manager':
        return (
          <div className="space-y-6">
            <SectionHeader title="Leave Manager" description="Review and manage staff leave applications submitted from the mobile app." />
            <LeaveManager />
          </div>
        );

      case 'Assets':
        return (
          <div className="space-y-6">
            <SectionHeader title="Asset Lifecycle" description="Track and manage the total lifecycle of hospital assets." />
            <AssetTracker />
          </div>
        );
      case 'Consumables':
        return (
          <div className="space-y-6">
            <SectionHeader title="Consumables Monitor" description="Track cleaning supplies and personal protective equipment stock levels." />
            <Consumables />
          </div>
        );
      case 'Settings':
        return (
          <div className="space-y-6">
            <SectionHeader title="Settings" description="Manage your account, preferences, and system settings." />
            <Settings />
          </div>
        );
      case 'Profile':
        return (
          <div className="space-y-6">
            <SectionHeader title="My Profile" description="View and manage your personal account details." />
            <Profile />
          </div>
        );
      case 'Security':
        return (
          <div className="space-y-6">
            <SectionHeader title="Security Controls" description="Protect your account and manage your credentials." />
            <Security />
          </div>
        );
      default:
        return (
          <div className="h-[400px] flex flex-col space-y-4">
            <SectionHeader title={activeSection} description="Section content is coming soon." />
            <div className="flex-1 flex items-center justify-center text-slate-400 font-bold uppercase tracking-widest border border-dashed border-border rounded-2xl bg-slate-50/50">
              Under Development
            </div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout>
      {renderContent()}
    </DashboardLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;