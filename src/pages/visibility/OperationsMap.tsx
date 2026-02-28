import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../../utils/cn';

export const OperationsMap: React.FC = () => {
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  // Mock rooms for the SVG map
  const rooms = [
    { id: '101', x: 50, y: 50, w: 100, h: 80, status: 'clean' },
    { id: '102', x: 160, y: 50, w: 100, h: 80, status: 'pending' },
    { id: '103', x: 270, y: 50, w: 100, h: 80, status: 'emergency' },
    { id: '104', x: 50, y: 140, w: 100, h: 80, status: 'clean' },
    { id: '105', x: 160, y: 140, w: 100, h: 80, status: 'clean' },
    { id: '106', x: 270, y: 140, w: 100, h: 80, status: 'pending' },
  ];

  return (
    <div className="flex flex-col h-full relative overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#0f172a]/20 backdrop-blur-md z-10">
        <h3 className="font-bold text-slate-200">Live Operations Map</h3>
        <div className="flex items-center gap-2">
          <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-all">
            <ZoomIn size={16} />
          </button>
          <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-all">
            <ZoomOut size={16} />
          </button>
          <div className="w-[1px] h-4 bg-white/10 mx-1" />
          <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-all">
            <Maximize2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-[#020617] relative flex items-center justify-center p-8">
        {/* Mock Hospital Floor Plan SVG */}
        <svg width="450" height="300" viewBox="0 0 450 300" className="drop-shadow-2xl">
          {/* Walls/Outline */}
          <rect x="10" y="10" width="430" height="280" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />

          {/* Rooms */}
          {rooms.map((room) => (
            <g
              key={room.id}
              onClick={() => setSelectedRoom(room.id)}
              className="cursor-pointer group"
            >
              <rect
                x={room.x}
                y={room.y}
                width={room.w}
                height={room.h}
                className={cn(
                  "transition-all duration-300 stroke-2",
                  room.status === 'clean' ? "fill-emerald-500/10 stroke-emerald-500/30 group-hover:fill-emerald-500/20" :
                    room.status === 'pending' ? "fill-amber-500/10 stroke-amber-500/30 group-hover:fill-amber-500/20" :
                      "fill-rose-500/10 stroke-rose-500/50 group-hover:fill-rose-500/20 animate-pulse",
                  selectedRoom === room.id && "stroke-blue-500 stroke-[3px] fill-blue-500/10"
                )}
              />
              <text
                x={room.x + room.w / 2}
                y={room.y + room.h / 2}
                textAnchor="middle"
                className="text-[10px] fill-slate-500 font-bold pointer-events-none uppercase tracking-tighter"
              >
                Room {room.id}
              </text>
            </g>
          ))}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 flex flex-col gap-2 p-2 bg-[#0f172a]/80 backdrop-blur-md rounded-lg border border-white/5 text-[9px] font-bold uppercase tracking-widest text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" /> Clean
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]" /> Pending
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_5px_rgba(244,63,94,0.5)]" /> Emergency
          </div>
        </div>
      </div>

      {/* Selected Room Detail (Mini Drawer effect) */}
      {selectedRoom && (
        <div className="absolute right-0 top-[57px] bottom-0 w-48 bg-[#0f172a]/95 backdrop-blur-md border-l border-white/10 p-4 transition-transform z-20 shadow-2xl">
          <div className="flex justify-between items-start mb-4">
            <h4 className="font-bold text-white text-sm">Room {selectedRoom}</h4>
            <button onClick={() => setSelectedRoom(null)} className="text-slate-500 hover:text-white">×</button>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Last Action</p>
              <p className="text-xs text-slate-300">Cleaning (10:45 AM)</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Assigned Staff</p>
              <p className="text-xs text-slate-300">John Doe</p>
            </div>
            <button className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase rounded-lg transition-colors">
              Open Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
