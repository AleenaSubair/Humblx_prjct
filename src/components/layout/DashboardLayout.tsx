import React from 'react';
import { cn } from '../../utils/cn';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <div className="flex h-screen w-full bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-col flex-1 relative overflow-hidden">
        <Header />
        <main className={cn(
          "flex-1 overflow-y-auto p-6 transition-all duration-300 ease-in-out",
          "scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
        )}>
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};