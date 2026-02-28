import { AlertTriangle, CheckCircle2, Clock, QrCode, Ticket } from 'lucide-react';
import React from 'react';
import { cn } from '../../utils/cn';

interface Incident {
  id: string;
  type: 'qr_scan' | 'ticket_created' | 'status_update' | 'emergency';
  title: string;
  description: string;
  time: string;
  status: 'info' | 'success' | 'warning' | 'error';
}

const incidents: Incident[] = [
  {
    id: '1',
    type: 'qr_scan',
    title: 'Room 402 Scanned',
    description: 'Staff: John | Status: Cleaning Started',
    time: '2 mins ago',
    status: 'info'
  },
  {
    id: '2',
    type: 'emergency',
    title: 'Emergency Alert',
    description: 'Ward B - Critical Equipment Failure',
    time: '5 mins ago',
    status: 'error'
  },
  {
    id: '3',
    type: 'ticket_created',
    title: 'New Maintenance Ticket',
    description: 'AC Repair requested in Room 105',
    time: '12 mins ago',
    status: 'warning'
  },
  {
    id: '4',
    type: 'status_update',
    title: 'Task Completed',
    description: 'Sterilization of OT-2 verified',
    time: '20 mins ago',
    status: 'success'
  }
];

const IconMap = {
  qr_scan: QrCode,
  ticket_created: Ticket,
  status_update: CheckCircle2,
  emergency: AlertTriangle
};

const ColorMap = {
  info: 'text-blue-400 bg-blue-400/10',
  success: 'text-emerald-400 bg-emerald-400/10',
  warning: 'text-amber-400 bg-amber-400/10',
  error: 'text-rose-400 bg-rose-400/10'
};

export const IncidentFeed: React.FC = () => {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <h3 className="font-bold text-slate-200 flex items-center gap-2">
          <Clock size={16} className="text-blue-400" />
          Live Incident Feed
        </h3>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-bold uppercase tracking-wider animate-pulse">
          Live
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-white/5">
        {incidents.map((incident, idx) => {
          const Icon = IconMap[incident.type];
          return (
            <div key={incident.id} className="relative pl-8 group">
              {/* Timeline Line */}
              {idx !== incidents.length - 1 && (
                <div className="absolute left-[11px] top-6 bottom-[-24px] w-[2px] bg-white/5 group-hover:bg-blue-500/20 transition-colors" />
              )}

              {/* Timeline Dot/Icon */}
              <div className={cn(
                "absolute left-0 top-0 w-6 h-6 rounded-full flex items-center justify-center z-10 shadow-lg",
                ColorMap[incident.status]
              )}>
                <Icon size={12} />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-200 group-hover:text-blue-400 transition-colors">
                    {incident.title}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-medium">{incident.time}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {incident.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5 bg-white/2">
        <button className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-400 hover:text-white transition-all">
          View All Logs
        </button>
      </div>
    </div>
  );
};
