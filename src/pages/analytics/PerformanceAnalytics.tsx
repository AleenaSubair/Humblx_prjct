import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import { useMemo, useState } from 'react';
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

const dailyPerformanceData = [
  { name: '08:00', completion: 70 },
  { name: '10:00', completion: 85 },
  { name: '12:00', completion: 92 },
  { name: '14:00', completion: 80 },
  { name: '16:00', completion: 95 },
  { name: '18:00', completion: 88 },
];

const monthlyPerformanceData = [
  { name: 'Week 1', completion: 82 },
  { name: 'Week 2', completion: 88 },
  { name: 'Week 3', completion: 91 },
  { name: 'Week 4', completion: 95 },
];

const departmentDist = [
  { name: 'Radiology', value: 400, color: '#3b82f6' },
  { name: 'ICU', value: 300, color: '#6366f1' },
  { name: 'Emergency', value: 300, color: '#f43f5e' },
  { name: 'General', value: 200, color: '#10b981' },
];

const MetricCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="p-6 rounded-2xl bg-card border border-border relative overflow-hidden group hover:border-primary/20 transition-all shadow-sm">
    <div className={cn("absolute top-0 right-0 w-24 h-24 blur-3xl rounded-full -z-10 opacity-5", color)} />
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-2 rounded-lg bg-slate-50 border border-slate-100 shadow-sm", color.replace('bg-', 'text-'))}>
        <Icon size={20} />
      </div>
      <div className="flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 shadow-sm font-inter">
        <TrendingUp size={10} /> {change}
      </div>
    </div>
    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1 font-inter">{title}</p>
    <h3 className="text-2xl font-black text-slate-900 tracking-tight font-inter">{value}</h3>
  </div>
);

export const PerformanceAnalytics = () => {
  const isAdmin = true;
  const [timeFrame, setTimeFrame] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');

  const activeData = useMemo(() => {
    switch (timeFrame) {
      case 'Daily': return dailyPerformanceData;
      case 'Monthly': return monthlyPerformanceData;
      default: return staffPerformanceData;
    }
  }, [timeFrame]);

  const metrics = [
    { title: "Avg Response Time", value: isAdmin ? "4.2m" : "3.8m", change: "+12%", icon: Zap, color: "bg-blue-500" },
    { title: "Task Completion", value: isAdmin ? "98.4%" : "99.1%", change: "+5%", icon: CheckCircle2, color: "bg-emerald-500" },
    { title: "Active Incidents", value: isAdmin ? "12" : "2", change: "-2.5%", icon: AlertTriangle, color: "bg-rose-500" },
    { title: "Staff Productivity", value: isAdmin ? "92/hr" : "94/hr", change: "+8.2%", icon: Target, color: "bg-indigo-500" },
  ];

  const leaderboard = [
    { name: 'Radiology Sanitation', score: 98, trend: '+4.2%', department: 'Housekeeping' },
    { name: 'ICU Terminal Clean', score: 95, trend: '+2.1%', department: 'Housekeeping' },
    { name: 'Emergency Sterilization', score: 92, trend: '-0.5%', department: 'Housekeeping' },
    { name: 'General Ward Team', score: 90, trend: '+1.5%', department: 'Housekeeping' },
  ];

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m) => (
          <MetricCard key={m.title} {...m} />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Performance Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 tracking-tight font-inter text-sm">
              <TrendingUp size={16} className="text-primary" />
              Housekeeping Efficiency
            </h3>
            <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1 shadow-inner border border-slate-200">
              {(['Daily', 'Weekly', 'Monthly'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeFrame(tf)}
                  className={cn(
                    "px-3 py-1 text-[10px] font-black uppercase transition-all rounded-md",
                    timeFrame === tf
                      ? "bg-white text-primary shadow-sm border border-slate-200"
                      : "text-slate-500 hover:text-slate-900"
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeData}>
                <defs>
                  <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 700 }}
                  className="text-slate-500"
                />
                <YAxis
                  hide
                />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--foreground)' }}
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
        <div className="p-6 rounded-3xl bg-card border border-border shadow-sm flex flex-col">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-8 tracking-tight font-inter text-sm">
            <BarChart3 size={16} className="text-indigo-600" />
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
                  {departmentDist.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-6">
            {departmentDist.map((dept) => (
              <div key={dept.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: dept.color }} />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter font-inter">{dept.name}</span>
                </div>
                <span className="text-xs font-black text-slate-900 font-inter">{((dept.value / 1200) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="p-6 rounded-3xl bg-card border border-border shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-900 uppercase tracking-widest text-xs flex items-center gap-2 font-inter">
            <Target size={14} className="text-emerald-600" />
            Top Performing Units
          </h3>
          <button className="text-[10px] font-black text-primary hover:text-slate-900 uppercase tracking-widest flex items-center gap-1 transition-colors font-inter">
            Full Leaderboard <ArrowUpRight size={10} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leaderboard.map((unit) => (
            <div key={unit.name} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between hover:border-primary/30 transition-all cursor-pointer group shadow-sm">
              <div>
                <p className="text-xs font-bold text-slate-900 mb-1 font-inter">{unit.name}</p>
                <div className="w-32 h-1 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-primary/40 w-[80%] group-hover:bg-primary transition-colors" style={{ width: `${unit.score}%` }} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-900 font-inter">{unit.score}</p>
                <p className="text-[8px] font-black text-emerald-600 font-inter">{unit.trend}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
