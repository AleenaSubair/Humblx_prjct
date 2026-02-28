import {
  AlertCircle,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  LayoutGrid,
  List,
  Plus,
  PlusCircle,
  Search,
  Smartphone,
  Trash2,
  Users
} from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../../utils/cn';

interface ChecklistItem {
  id: string;
  text: string;
}

interface ChecklistTemplate {
  id: string;
  title: string;
  category: 'Housekeeping' | 'Engineering' | 'Clinical' | 'Compliance';
  itemsCount: number;
  recurrence: 'Daily' | 'Shift' | 'Weekly' | 'On-Demand';
  lastUpdated: string;
  status: 'active' | 'draft';
  description?: string;
  items?: string[];
}

const INITIAL_TEMPLATES: ChecklistTemplate[] = [
  { id: 'TPL-001', title: 'Ward A - Daily Sanitation', category: 'Housekeeping', itemsCount: 5, recurrence: 'Daily', lastUpdated: '2h ago', status: 'active', items: ['Sweep Floors', 'Refill Sanitizer', 'Check Light Bulbs', 'Clean Bedsteads', 'Trash Removal'] },
  { id: 'TPL-002', title: 'OT-1 Sterilization Protocol', category: 'Clinical', itemsCount: 3, recurrence: 'Shift', lastUpdated: '5h ago', status: 'active', items: ['Surface Disinfection', 'Tool Sterilization', 'Air Quality Check'] },
  { id: 'TPL-003', title: 'MRI Cooling System Check', category: 'Engineering', itemsCount: 4, recurrence: 'Daily', lastUpdated: '1d ago', status: 'active', items: ['Nitrogen Level', 'Compressor Noise', 'Temperature Gauge', 'Leak Inspection'] },
];

export const ChecklistManager: React.FC = () => {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mode, setMode] = useState<'browse' | 'create' | 'preview'>('browse');
  const [selectedTemplate, setSelectedTemplate] = useState<ChecklistTemplate | null>(null);
  const [allTemplates, setAllTemplates] = useState<ChecklistTemplate[]>(INITIAL_TEMPLATES);

  // New Template State
  const [newTemplate, setNewTemplate] = useState({
    title: '',
    category: 'Housekeeping' as ChecklistTemplate['category'],
    recurrence: 'Daily' as ChecklistTemplate['recurrence'],
    items: ['Check floor hygiene', 'Refill soap dispensers']
  });

  const handleCreate = () => {
    setNewTemplate({
      title: '',
      category: 'Housekeeping',
      recurrence: 'Daily',
      items: ['Check floor hygiene', 'Refill soap dispensers']
    });
    setMode('create');
  };

  const handleSave = () => {
    if (!newTemplate.title) return;

    const template: ChecklistTemplate = {
      id: `TPL-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTemplate.title,
      category: newTemplate.category,
      recurrence: newTemplate.recurrence,
      itemsCount: newTemplate.items.filter(i => i.trim()).length,
      lastUpdated: 'Just now',
      status: 'active',
      items: newTemplate.items.filter(i => i.trim())
    };

    setAllTemplates([template, ...allTemplates]);
    setMode('browse');
  };

  const handleDelete = (id: string) => {
    setAllTemplates(allTemplates.filter(t => t.id !== id));
  };

  const handlePreview = (tpl: ChecklistTemplate) => {
    setSelectedTemplate(tpl);
    setMode('preview');
  };

  const addItem = () => {
    setNewTemplate({ ...newTemplate, items: [...newTemplate.items, ''] });
  };

  const removeItem = (index: number) => {
    const updated = [...newTemplate.items];
    updated.splice(index, 1);
    setNewTemplate({ ...newTemplate, items: updated });
  };

  const updateItem = (index: number, val: string) => {
    const updated = [...newTemplate.items];
    updated[index] = val;
    setNewTemplate({ ...newTemplate, items: updated });
  };

  if (mode === 'create') {
    return (
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <button onClick={() => setMode('browse')} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
            <ChevronLeft size={16} /> Back to Templates
          </button>
          <button
            onClick={handleSave}
            disabled={!newTemplate.title}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all font-inter"
          >
            Save Template
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            {/* Info Section */}
            <section className="p-6 rounded-2xl bg-[#0f172a]/40 border border-white/5 space-y-6">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-white/5 pb-4">General Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Template Title</label>
                  <input
                    type="text"
                    placeholder="e.g., ICU Morning Sterilization"
                    value={newTemplate.title}
                    onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Category</label>
                    <select
                      value={newTemplate.category}
                      onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value as any })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-400 outline-none appearance-none"
                    >
                      <option value="Housekeeping">Housekeeping</option>
                      <option value="Clinical">Clinical</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Compliance">Compliance</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Recurrence</label>
                    <select
                      value={newTemplate.recurrence}
                      onChange={(e) => setNewTemplate({ ...newTemplate, recurrence: e.target.value as any })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-400 outline-none appearance-none"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Shift">Every Shift</option>
                      <option value="Weekly">Weekly</option>
                      <option value="On-Demand">On-Demand</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* Items Section */}
            <section className="p-6 rounded-2xl bg-[#0f172a]/40 border border-white/5 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Checklist Items</h3>
                <button onClick={addItem} className="text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1 text-[10px] font-black uppercase">
                  <Plus size={14} /> Add Point
                </button>
              </div>
              <div className="space-y-3">
                {newTemplate.items.map((item, i) => (
                  <div key={i} className="flex gap-3 group">
                    <div className="flex-1 relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-600">{i + 1}.</span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateItem(i, e.target.value)}
                        placeholder="Describe the checking point..."
                        className="w-full bg-white/2 border border-white/5 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:bg-white/5 focus:border-blue-500/20 outline-none transition-all"
                      />
                    </div>
                    <button
                      onClick={() => removeItem(i)}
                      className="p-3 text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Preview Column */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-600/10 to-indigo-600/10 border border-blue-500/20 backdrop-blur-md">
              <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Live Insights</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Total Points</span>
                  <span className="font-bold text-white">{newTemplate.items.filter(i => i.trim()).length}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Estimated Duration</span>
                  <span className="font-bold text-white">{newTemplate.items.filter(i => i.trim()).length * 2} mins</span>
                </div>
                <div className="pt-4 border-t border-white/5">
                  <p className="text-[9px] text-slate-500 italic">This template will generate approximately 90 check-logs per month.</p>
                </div>
              </div>
            </div>

            <button className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex flex-col items-center gap-2 group">
              <Smartphone size={24} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Interactive Preview</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'preview') {
    return (
      <div className="flex flex-col items-center gap-8 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between w-full">
          <button onClick={() => setMode('browse')} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
            <ChevronLeft size={16} /> Exit Preview
          </button>
          <div className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase">
            Staff View Sim
          </div>
        </div>

        {/* Mock Mobile Device */}
        <div className="w-[320px] h-[640px] bg-[#020816] rounded-[40px] border-[8px] border-slate-900 shadow-[0_40px_100px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col">
          {/* Mobile Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-900 rounded-b-2xl z-20" />

          {/* Header */}
          <div className="bg-blue-600 p-6 pt-10 text-white">
            <p className="text-[10px] font-black uppercase opacity-70">Check-log #8291</p>
            <h2 className="text-lg font-bold leading-tight">{selectedTemplate?.title}</h2>
            <div className="flex items-center gap-2 mt-4 text-[10px] font-bold bg-black/20 p-2 rounded-lg">
              <AlertCircle size={14} /> Finish before 10:30 AM
            </div>
          </div>

          {/* Checklist Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#020816]">
            {selectedTemplate?.items?.map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 active:scale-95 transition-all hover:bg-white/10 cursor-pointer group/item">
                <div className="w-6 h-6 rounded-lg border-2 border-white/10 flex items-center justify-center group-active/item:scale-90 transition-transform">
                  <div className="w-2 h-2 rounded-full bg-transparent group-active/item:bg-blue-500" />
                </div>
                <span className="text-sm font-medium text-slate-300 group-hover/item:text-white transition-colors">{item}</span>
              </div>
            ))}
            {(!selectedTemplate?.items || selectedTemplate.items.length === 0) && (
              <div className="p-8 text-center text-slate-600 text-[10px] uppercase font-bold tracking-widest">
                No items in this template
              </div>
            )}
            <div className="pt-4 px-2">
              <p className="text-[9px] text-slate-600 font-bold uppercase mb-2">Technician Notes</p>
              <textarea className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white h-20 outline-none focus:ring-1 focus:ring-blue-500/20" placeholder="Add observations..." />
            </div>
          </div>

          {/* Mobile Footer */}
          <div className="p-4 bg-white/5 border-t border-white/5">
            <button className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold text-sm shadow-xl shadow-blue-600/20 active:scale-95 transition-all">
              Submit Checklist
            </button>
          </div>
        </div>

        <p className="text-slate-500 text-center max-w-sm text-xs leading-relaxed">
          This is a simulated view of how a <b>Housekeeping Executive</b> would interact with the digital twin of this checklist on their mobile device.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Layout Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search templates..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-inter"
            />
          </div>
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            <button
              onClick={() => setView('grid')}
              className={cn("p-1.5 rounded-lg transition-all", view === 'grid' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-slate-500 hover:text-white")}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setView('list')}
              className={cn("p-1.5 rounded-lg transition-all", view === 'list' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-slate-500 hover:text-white")}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        <button onClick={handleCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all font-inter">
          <PlusCircle size={16} /> Create Template
        </button>
      </div>

      {/* Grid View */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {allTemplates.map((tpl) => (
            <div key={tpl.id} className="p-6 rounded-2xl bg-[#0f172a]/80 border border-white/5 backdrop-blur-xl group hover:border-blue-500/30 transition-all shadow-2xl relative overflow-hidden flex flex-col min-h-[300px]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -z-10 group-hover:bg-blue-500/10 transition-colors" />

              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-400 group-hover:scale-110 transition-transform">
                  <ClipboardCheck size={24} />
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                    tpl.status === 'active' ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" : "text-slate-500 border-white/10 bg-white/5"
                  )}>
                    {tpl.status}
                  </span>
                </div>
              </div>

              <h3 className="font-bold text-slate-200 text-lg mb-1">{tpl.title}</h3>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6">{tpl.category}</p>

              <div className="grid grid-cols-2 gap-4 mt-auto pt-6 border-t border-white/5">
                <div>
                  <p className="text-[8px] text-slate-500 uppercase font-bold tracking-widest mb-1">Check Items</p>
                  <p className="text-sm font-bold text-white">{tpl.itemsCount} Points</p>
                </div>
                <div>
                  <p className="text-[8px] text-slate-500 uppercase font-bold tracking-widest mb-1">Recurrence</p>
                  <div className="flex items-center gap-1.5 text-blue-400">
                    <Clock size={12} />
                    <span className="text-xs font-bold">{tpl.recurrence}</span>
                  </div>
                </div>
              </div>

              {/* Hover Actions */}
              <div className="absolute inset-0 bg-[#0f172a]/95 flex flex-col items-center justify-center gap-3 p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={() => handlePreview(tpl)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-blue-500 transition-colors flex items-center justify-center gap-2"
                >
                  <Smartphone size={14} /> Preview Staff View
                </button>
                <button className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
                  Duplicate Template
                </button>
                <div className="flex gap-2 w-full mt-4">
                  <button className="flex-1 py-2 rounded-lg bg-white/5 text-slate-400 text-[10px] font-bold uppercase hover:text-white transition-colors">
                    Archive
                  </button>
                  <button
                    onClick={() => handleDelete(tpl.id)}
                    className="p-2 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Quick Add Placeholder */}
          <button
            onClick={handleCreate}
            className="p-6 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-white/2 hover:border-blue-500/30 transition-all min-h-[300px]"
          >
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:scale-110 group-hover:text-blue-500 transition-all font-inter">
              <PlusCircle size={32} />
            </div>
            <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-300 font-inter">Create New Checklist</p>
          </button>
        </div>
      ) : (
        /* List View (Simplified) */
        <div className="rounded-2xl bg-[#0f172a]/40 border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-white/5 bg-white/2">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Template</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Recurrence</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allTemplates.map(tpl => (
                <tr key={tpl.id} className="hover:bg-white/2 transition-colors group">
                  <td className="px-6 py-4 font-bold text-slate-200 text-sm">{tpl.title}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest bg-blue-400/10 px-2 py-0.5 rounded border border-blue-400/20">{tpl.recurrence}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-1.5 h-1.5 rounded-full", tpl.status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-500")} />
                      <span className="text-xs font-medium text-slate-400 uppercase">{tpl.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handlePreview(tpl)} className="p-2 hover:bg-white/5 rounded-lg text-blue-500 transition-all" title="Preview">
                        <Smartphone size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(tpl.id)}
                        className="p-2 hover:bg-rose-500/10 rounded-lg text-rose-500 transition-all"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Summary Stats */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-inter">Digitalized Flows</span>
            <span className="text-2xl font-black text-white">{allTemplates.length}</span>
          </div>
          <div className="w-[1px] h-10 bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-inter">Compliance Rate</span>
            <span className="text-2xl font-black text-emerald-400">99.8%</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-[#010816] bg-slate-800 flex items-center justify-center">
                <Users size={14} className="text-slate-500" />
              </div>
            ))}
          </div>
          <p className="text-[10px] font-bold text-slate-500 uppercase font-inter">Active Curators</p>
        </div>
      </div>
    </div>
  );
};
