import { DashboardLayout } from './components/layout/DashboardLayout';
import { ComplianceReports } from './pages/audit/ComplianceReports';
import { PerformanceAnalytics } from './pages/audit/PerformanceAnalytics';
import { ChecklistManager } from './pages/execution/ChecklistManager';
import { QRStudio } from './pages/execution/QRStudio';
import { SmartScheduler } from './pages/execution/SmartScheduler';
import { TicketKanban } from './pages/execution/TicketKanban';
import { AssetTracker } from './pages/inventory/AssetTracker';
import { Consumables } from './pages/inventory/Consumables';
import { IncidentFeed } from './pages/visibility/IncidentFeed';
import { OperationsMap } from './pages/visibility/OperationsMap';
import { StaffDirectory } from './pages/visibility/StaffDirectory';
import { StaffTracking } from './pages/visibility/StaffTracking';
import { useUIStore } from './store/uiStore';

function DashboardHome() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold bg-white bg-clip-text text-transparent">
          Operational Overview
        </h1>
        <p className="text-slate-400 mt-1 text-sm font-medium">
          Real-time hospital command center status and visibility.
        </p>
      </header>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md shadow-xl hover:border-blue-500/30 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl rounded-full" />
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Live Assets</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-white tracking-tighter">1,284</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold tracking-tight">↑ 12.5%</span>
          </div>
          <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 w-[70%]" />
          </div>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md shadow-xl hover:border-indigo-500/30 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-3xl rounded-full" />
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Tickets</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-white tracking-tighter">42</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold tracking-tight">8 CRITICAL</span>
          </div>
          <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 w-[40%]" />
          </div>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md shadow-xl hover:border-emerald-500/30 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-3xl rounded-full" />
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Staff On-Duty</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-white tracking-tighter">156</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold tracking-tight">95% CAPACITY</span>
          </div>
          <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 w-[95%]" />
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 auto-rows-[600px]">
        <div className="lg:col-span-2 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md shadow-2xl overflow-hidden">
          <OperationsMap />
        </div>
        <div className="flex flex-col gap-6 h-full">
          <div className="flex-1 rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md shadow-2xl overflow-hidden">
            <IncidentFeed />
          </div>
          <div className="h-[280px] rounded-2xl bg-[#0f172a]/40 border border-white/5 backdrop-blur-md shadow-2xl overflow-hidden">
            <StaffTracking />
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, description }: { title: string, description: string }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-bold bg-white bg-clip-text text-transparent">
        {title}
      </h1>
      <p className="text-slate-400 mt-1 text-sm font-medium">
        {description}
      </p>
    </header>
  );
}

function App() {
  const activeSection = useUIStore((state) => state.activeSection);

  const renderContent = () => {
    switch (activeSection) {
      case 'Dashboard':
        return <DashboardHome />;
      case 'Operations Map':
        return (
          <div className="h-[800px] flex flex-col space-y-4">
            <SectionHeader title="Operations Map" description="Interactive floor plan for real-time room status tracking." />
            <div className="flex-1 rounded-2xl bg-[#0f172a]/40 border border-white/5 overflow-hidden">
              <OperationsMap />
            </div>
          </div>
        );
      case 'Staff Tracking':
        return (
          <div className="space-y-6">
            <SectionHeader title="Staff Tracking" description="Monitor staff presence and workload in real-time." />
            <div className="rounded-2xl bg-[#0f172a]/40 border border-white/5 min-h-[600px]">
              <StaffTracking />
            </div>
          </div>
        );
      case 'Staff Directory':
        return (
          <div className="space-y-6">
            <SectionHeader title="Staff Directory" description="Complete searchable database of all hospital staff by department." />
            <StaffDirectory />
          </div>
        );
      case 'Incident Feed':
        return (
          <div className="space-y-6">
            <SectionHeader title="Incident Feed" description="Real-time timeline of all hospital operations events." />
            <div className="rounded-2xl bg-[#0f172a]/40 border border-white/5 min-h-[600px]">
              <IncidentFeed />
            </div>
          </div>
        );
      case 'Smart Scheduler':
        return (
          <div className="space-y-6">
            <SectionHeader title="Smart Scheduler" description="AI-assisted shift planning and staff allocation." />
            <SmartScheduler />
          </div>
        );
      case 'Ticket Manager':
        return (
          <div className="space-y-6">
            <SectionHeader title="Ticket Manager" description="Manage and track hospital service requests." />
            <TicketKanban />
          </div>
        );
      case 'Checklist Manager':
        return (
          <div className="space-y-6">
            <SectionHeader title="Checklist Manager" description="Digitalize and manage housekeeping & maintenance check-logs." />
            <ChecklistManager />
          </div>
        );
      case 'QR Studio':
        return (
          <div className="space-y-6">
            <SectionHeader title="QR Studio" description="Digital twin generation for rooms and assets." />
            <QRStudio />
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
      case 'Compliance':
        return (
          <div className="space-y-6">
            <SectionHeader title="Compliance & Audit" description="NABH and JCI ready reporting and audit logs." />
            <ComplianceReports />
          </div>
        );
      case 'Analytics':
        return (
          <div className="space-y-6">
            <SectionHeader title="Performance Analytics" description="Deep-dive into hospital operational efficiency and staff productivity." />
            <PerformanceAnalytics />
          </div>
        );
      default:
        return (
          <div className="h-[400px] flex flex-col space-y-4">
            <SectionHeader title={activeSection} description="Section content is coming soon." />
            <div className="flex-1 flex items-center justify-center text-slate-500 font-bold uppercase tracking-widest border border-dashed border-white/10 rounded-2xl">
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
  )
}

export default App;