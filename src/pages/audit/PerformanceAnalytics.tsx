import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { cn } from '../../utils/cn';

const staffPerformanceData = [
  { name: 'Mon', completion: 85, tickets: 12 },
  { name: 'Tue', completion: 92, tickets: 15 },
  { name: 'Wed', completion: 78, tickets: 10 },
  { name: 'Thu', completion: 95, tickets: 18 },
  { name: 'Fri', completion: 88, tickets: 14 },
  { name: 'Sat', completion: 100, tickets: 20 },
  { name: 'Sun', completion: 98, tickets: 16 },
];

const departmentDist = [
  { name: 'Radiology', value: 400, color: '#3b82f6' },
  { name: 'ICU', value: 300, color: '#6366f1' },
  { name: 'Emergency', value: 300, color: '#f43f5e' },
  { name: 'General', value: 200, color: '#10b981' },
];

const MetricCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="p-6 rounded-2xl bg-[#0f172a]/80 border border-white/5 backdrop-blur-xl relative overflow-hidden group hover:border-blue-500/20 transition-all shadow-2xl">
    <div className={cn("absolute top-0 right-0 w-24 h-24 blur-3xl rounded-full -z-10 opacity-10", color)} />
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-2 rounded-lg bg-white/5 border border-white/5", color.replace('bg-', 'text-'))}>
        <Icon size={20} />
      </div>
      <div className="flex items-center gap-1 text-[10px] font-black text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
        <TrendingUp size={10} /> {change}
      </div>
    </div>
    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">{title}</p>
    <h3 className="text-2xl font-black text-white">{value}</h3>
  </div>
);

export const PerformanceAnalytics: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Avg Response Time" value="4.2m" change="+12%" icon={Zap} color="bg-blue-500" />
        <MetricCard title="Task Completion" value="98.4%" change="+5%" icon={CheckCircle2} color="bg-emerald-500" />
        <MetricCard title="Active Incidents" value="12" change="-2.5%" icon={AlertTriangle} color="bg-rose-500" />
        <MetricCard title="Staff Productivity" value="92/hr" change="+8.2%" icon={Target} color="bg-indigo-500" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Performance Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#0f172a]/60 border border-white/5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-200 flex items-center gap-2 tracking-tight">
              <TrendingUp size={16} className="text-blue-400" />
              Efficiency Trend
            </h3>
            <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1">
              <button className="px-3 py-1 text-[10px] font-black uppercase bg-blue-600 text-white rounded-md shadow-lg">Weekly</button>
              <button className="px-3 py-1 text-[10px] font-black uppercase text-slate-500 hover:text-white">Monthly</button>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={staffPerformanceData}>
                <defs>
                  <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }}
                />
                <YAxis
                  hide
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area
                  type="monotone"
                  dataKey="completion"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorComp)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="p-6 rounded-3xl bg-[#0f172a]/60 border border-white/5 shadow-2xl backdrop-blur-md flex flex-col">
          <h3 className="font-bold text-slate-200 flex items-center gap-2 mb-8 tracking-tight">
            <BarChart3 size={16} className="text-indigo-400" />
            Task Distribution
          </h3>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={departmentDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {departmentDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-6">
            {departmentDist.map((dept, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: dept.color }} />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{dept.name}</span>
                </div>
                <span className="text-xs font-black text-white">{((dept.value / 1200) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-200 uppercase tracking-widest text-xs flex items-center gap-2">
            <Target size={14} className="text-emerald-400" />
            Top Performing Units
          </h3>
          <button className="text-[10px] font-black text-blue-400 hover:text-white uppercase tracking-widest flex items-center gap-1">
            Full Leaderboard <ArrowUpRight size={10} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Radiology Team', score: 98, trend: '+4.2%' },
            { name: 'ICU Maintenance', score: 95, trend: '+2.1%' },
            { name: 'Housekeeping A', score: 92, trend: '-0.5%' },
          ].map((unit, i) => (
            <div key={i} className="p-4 rounded-xl bg-white/2 border border-white/5 flex items-center justify-between hover:border-blue-500/30 transition-all cursor-pointer group">
              <div>
                <p className="text-xs font-bold text-slate-200 mb-1">{unit.name}</p>
                <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500/50 w-[80%] group-hover:bg-blue-500 transition-colors" style={{ width: `${unit.score}%` }} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-white">{unit.score}</p>
                <p className="text-[8px] font-black text-emerald-400">{unit.trend}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
