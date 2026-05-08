import { useState } from 'react';
import { TicketKanban } from './TicketKanban';
import { ServiceRequestManager } from './ServiceRequestManager';
import { cn } from '../../utils/cn';

export const TaskControlCenter = () => {
  const [activeTab, setActiveTab] = useState<'tickets' | 'serviceRequests'>('tickets');

  return (
    <div className="space-y-6">
      {/* Custom Tab Switcher */}
      <div className="flex p-1 bg-slate-100 rounded-2xl w-fit border border-slate-200">
        <button
          onClick={() => setActiveTab('tickets')}
          className={cn(
            "px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all",
            activeTab === 'tickets' 
              ? "bg-white text-slate-900 shadow-sm" 
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-50/50"
          )}
        >
          Department Tickets
        </button>
        <button
          onClick={() => setActiveTab('serviceRequests')}
          className={cn(
            "px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all",
            activeTab === 'serviceRequests' 
              ? "bg-white text-slate-900 shadow-sm" 
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-50/50"
          )}
        >
          Service Requests
        </button>
      </div>

      {/* Render Active Tab */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === 'tickets' && <TicketKanban />}
        {activeTab === 'serviceRequests' && <ServiceRequestManager />}
      </div>
    </div>
  );
};
