import {
  Clock,
  LayoutGrid,
  UserCheck,
  Users,
  CheckCircle2,
  Zap,
  ArrowRight
} from 'lucide-react';
import React, { useState } from 'react';
import { useServiceRequestStore, ServiceRequest } from '../../store/serviceRequestStore.tsx';
import { useStaffStore } from '../../store/staffStore.tsx';
import { cn } from '../../utils/cn';

const priorityColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600 border-slate-200',
  medium: 'bg-blue-50 text-blue-700 border-blue-200',
  high: 'bg-amber-50 text-amber-700 border-amber-200',
  critical: 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm'
};

const COLUMNS = [
  { 
    id: 'incoming', 
    label: 'Incoming', 
    description: 'Awaiting assignment',
    color: 'text-slate-600',
    bgColor: 'bg-slate-50'
  },
  { 
    id: 'assigned', 
    label: 'Assigned', 
    description: 'Staff member dispatched',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50'
  },
  { 
    id: 'completed', 
    label: 'Completed', 
    description: 'Task finished',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50'
  }
];

// --- Worker Picker (Housekeeping Admin Action) ---
const WorkerPicker = ({ requestId, currentWorker }: { requestId: string; currentWorker?: string }) => {
  const { assignWorker } = useServiceRequestStore();
  const { staffMembers } = useStaffStore();
  const [isOpen, setIsOpen] = useState(false);

  const availableStaff = staffMembers.filter(s => s.status !== 'offline');

  return (
    <div className="relative mt-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all",
          currentWorker 
            ? "bg-violet-50 border-violet-200 text-violet-700 shadow-sm" 
            : "bg-indigo-50 border-indigo-200 text-indigo-700 border-dashed hover:bg-indigo-100/50"
        )}
      >
        <div className="flex items-center gap-2">
          {currentWorker ? (
             <div className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center text-[8px] font-bold text-violet-700 shrink-0">
               {currentWorker.charAt(0)}
             </div>
          ) : (
            <UserCheck size={12} />
          )}
          <span className="truncate">{currentWorker || 'Assign Staff'}</span>
        </div>
        {!currentWorker && <ArrowRight size={10} />}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-50 p-1 animate-in fade-in slide-in-from-top-1 max-h-60 overflow-y-auto">
          {availableStaff.map(staff => (
            <button
              key={staff.id}
              onClick={() => {
                assignWorker(requestId, staff.id, staff.name);
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                {staff.name.charAt(0)}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">{staff.name}</p>
                <p className="text-[9px] text-slate-400 uppercase font-black">{staff.subRole}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const RequestCard = ({ request }: { request: ServiceRequest }) => {
  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group">
      <div className="flex justify-between items-start mb-3">
        <span className={cn("px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border", priorityColors[request.priority?.toLowerCase() || 'medium'])}>
          {request.priority || 'Medium'}
        </span>
        <span className="text-[9px] font-bold text-slate-200">#{request._id.slice(-4)}</span>
      </div>

      <h4 className="text-sm font-black text-slate-900 leading-snug mb-1">{request.type}</h4>
      <p className="text-[11px] text-slate-500 font-medium leading-relaxed line-clamp-2 mb-3">{request.details}</p>

      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-2 text-[9px] text-slate-400 font-bold uppercase">
          <Clock size={10} />
          {new Date(request.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-50">
        <WorkerPicker requestId={request._id} currentWorker={request.assignedWorkerName} />
      </div>
    </div>
  );
};

export const ServiceRequestManager = () => {
  const { serviceRequests, loading } = useServiceRequestStore();
  
  // Robust filtering for Housekeeping department
  const housekeepingRequests = serviceRequests.filter(req => {
    const dept = (req as any).assignedDepartment || req.department;
    return dept?.toLowerCase() === 'housekeeping';
  });

  const getColumnRequests = (colId: string) => {
    return housekeepingRequests.filter(req => {
      const status = req.status?.toLowerCase();
      if (colId === 'incoming') return !req.assignedWorkerName;
      if (colId === 'assigned') return req.assignedWorkerName && (status !== 'completed');
      if (colId === 'completed') return status === 'completed';
      return false;
    });
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {loading ? (
        <div className="flex gap-5 flex-1">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex-1 bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex gap-5 overflow-x-auto pb-4 flex-1 scrollbar-thin scrollbar-thumb-slate-200">
          {COLUMNS.map(col => {
            const colRequests = getColumnRequests(col.id);
            return (
              <div key={col.id} className="flex flex-col gap-4 min-w-[280px] flex-1">
                {/* Column Header */}
                <div className={cn("px-4 py-3 rounded-2xl border border-border flex items-center justify-between", col.bgColor)}>
                  <div>
                    <h3 className={cn("font-black uppercase tracking-widest text-[10px]", col.color)}>{col.label}</h3>
                    <p className="text-[9px] text-slate-400 font-medium mt-0.5">{col.description}</p>
                  </div>
                  <span className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border", col.bgColor, col.color, "border-current/20")}>
                    {colRequests.length}
                  </span>
                </div>

                {/* Column Body */}
                <div className="flex-1 space-y-3 rounded-2xl bg-slate-50/60 border border-dashed border-border p-2 min-h-[400px]">
                  {colRequests.length === 0 ? (
                    <div className="h-32 flex flex-col items-center justify-center text-[9px] text-slate-300 font-black uppercase tracking-widest gap-2">
                      <LayoutGrid size={16} className="opacity-20" />
                      No Requests
                    </div>
                  ) : (
                    colRequests.map(request => (
                      <RequestCard key={request._id} request={request} />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
