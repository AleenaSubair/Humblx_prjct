import React from 'react';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../utils/cn';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);

  return (
    <div className="flex h-screen w-full bg-[#0f172a] overflow-hidden text-slate-200">
      <Sidebar />
      <div className="flex flex-col flex-1 relative overflow-hidden">
        <Header />
        <main className={cn(
          "flex-1 overflow-y-auto p-6 transition-all duration-300 ease-in-out",
          "scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
        )}>
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>

        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 -z-10 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 -z-10 w-[400px] h-[400px] bg-indigo-600/10 blur-[100px] rounded-full" />
      </div>
    </div>
  );
};
