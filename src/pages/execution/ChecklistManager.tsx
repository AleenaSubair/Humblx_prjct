import {
  Activity,
  ChevronLeft,
  ClipboardCheck,
  Eye,
  Layers,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Edit,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { STAFF_SUB_ROLES, StaffSubRole, ZONES } from '../../data/staff';
import { ChecklistAssignment as StoreAssignment, ChecklistTemplate as StoreTemplate, useChecklistStore } from '../../store/checklistStore.tsx';
import { cn } from '../../utils/cn';

// Redefine local interfaces for consistency or map to store types
type LocalTemplate = StoreTemplate;

type DispatchTarget = { type: 'zone'; value: string } | { type: 'category'; value: string } | null;

const DispatchPicker = ({ templateId, assignments, assignDispatch }: { templateId: string; assignments: StoreAssignment[]; assignDispatch: (id: string, target: DispatchTarget) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<'zones' | 'categories'>('categories');

  const categories = Array.from(new Set(ZONES.map(z => z.category)));

  // Filter assignments for this specific template that are NOT completed
  const activeAssignments = assignments.filter(a => {
    if (!a.templateId) return false;
    const tplId = typeof a.templateId === 'string' ? a.templateId : a.templateId._id;
    return tplId === templateId && a.status !== 'completed';
  });

  const isLocationAssigned = (type: 'zone' | 'category', value: string) => {
    if (type === 'zone') {
      return activeAssignments.some(a => a.location === value);
    }
    // For categories, it's a bit more complex. Let's say if any zone in that category is assigned, we mark it.
    // Or simpler: if the assignment specifically targeted the category.
    return activeAssignments.some(a => a.location === value);
  };

  const buttonClass = "bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 border-dashed";

  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all focus:outline-none",
          buttonClass
        )}
      >
        <div className="flex items-center gap-2">
          <Plus size={12} className="text-slate-400" />
          <span className="truncate">Dispatch to Location</span>
        </div>
      </button>

      {isOpen && (
        <div
          className="absolute bottom-full left-0 right-0 mb-2 bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex border-b border-border bg-slate-50">
            <button
              onClick={() => setView('categories')}
              className={cn(
                "flex-1 py-2 text-[9px] font-black uppercase tracking-widest transition-all",
                view === 'categories' ? "bg-white text-indigo-600 border-r border-border" : "text-slate-400 hover:text-slate-600"
              )}
            >
              Categories
            </button>
            <button
              onClick={() => setView('zones')}
              className={cn(
                "flex-1 py-2 text-[9px] font-black uppercase tracking-widest transition-all",
                view === 'zones' ? "bg-white text-primary border-l border-border" : "text-slate-400 hover:text-slate-600"
              )}
            >
              Specific Zones
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-slate-200">
            {view === 'categories' ? (
              categories.map(cat => {
                const alreadyAssigned = isLocationAssigned('category', cat);
                return (
                  <button
                    key={cat}
                    disabled={alreadyAssigned}
                    onClick={() => {
                      assignDispatch(templateId, { type: 'category', value: cat });
                      setIsOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 p-2 rounded-lg text-left transition-all text-xs font-bold uppercase tracking-tight",
                      alreadyAssigned 
                        ? "opacity-50 cursor-not-allowed bg-slate-50 text-slate-400" 
                        : "hover:bg-indigo-50 text-slate-700 hover:text-indigo-600"
                    )}
                  >
                    <Layers size={12} className="text-slate-400" />
                    All {cat}s
                    {alreadyAssigned && <span className="ml-auto text-[8px] font-black text-rose-500 border border-rose-200 px-1 rounded">Active</span>}
                  </button>
                );
              })
            ) : (
              ZONES.map(zone => {
                const alreadyAssigned = isLocationAssigned('zone', zone.name);
                return (
                  <button
                    key={zone.id}
                    disabled={alreadyAssigned}
                    onClick={() => {
                      assignDispatch(templateId, { type: 'zone', value: zone.name });
                      setIsOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 p-2 rounded-lg text-left transition-all text-xs font-bold uppercase tracking-tight",
                      alreadyAssigned 
                        ? "opacity-50 cursor-not-allowed bg-slate-50 text-slate-400" 
                        : "hover:bg-slate-100 text-slate-700 hover:text-primary"
                    )}
                  >
                    <MapPin size={12} className="text-slate-400" />
                    {zone.name}
                    {alreadyAssigned && <span className="ml-auto text-[8px] font-black text-rose-500 border border-rose-200 px-1 rounded">Active</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const ChecklistManager = () => {
  const isAdmin = true;
  const { templates, assignments, addTemplate, updateTemplate, deleteTemplate, dispatchChecklist, loading } = useChecklistStore();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mode, setMode] = useState<'browse' | 'create' | 'edit'>('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedTpl, setExpandedTpl] = useState<string | null>(null);
  const [showOnlyOverdue, setShowOnlyOverdue] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);

  const assignDispatch = (templateId: string, target: DispatchTarget) => {
    if (!target) return;

    // 1. Identify which zones to target
    const targetZones = target.type === 'category' 
      ? ZONES.filter(z => z.category === target.value).map(z => z.name)
      : [target.value];

    // 2. Loop through each zone and create an individual assignment
    targetZones.forEach(zoneName => {
      // Check if an active assignment already exists for this template + specific zone
      const alreadyAssigned = assignments.some(a => {
        if (!a.templateId) return false;
        const tplId = typeof a.templateId === 'string' ? a.templateId : a.templateId._id;
        return tplId === templateId && a.location === zoneName && a.status !== 'completed';
      });

      if (alreadyAssigned) {
        console.warn(`Checklist already active in ${zoneName}. Skipping duplicate.`);
        return;
      }

      dispatchChecklist({
        templateId,
        staffId: 'ADMIN-SIM', // Simulation
        location: zoneName,
        status: 'pending',
        responses: templates.find(t => t.id === templateId)?.items.map(item => ({ itemText: item, isChecked: false })) || []
      });
    });
  };

  const filteredTemplates = templates
    .filter(tpl => {
      const title = tpl.title || '';
      const category = tpl.category || '';
      const matchSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchSearch;
    });

  const [newTemplate, setNewTemplate] = useState({
    title: '',
    category: 'Housekeeping' as StoreTemplate['category'],
    targetRole: 'All' as StoreTemplate['targetRole'],
    recurrence: 'Daily' as StoreTemplate['recurrence'],
    items: ['Check floor hygiene', 'Refill soap dispensers']
  });

  const handleCreate = () => {
    setEditingTemplateId(null);
    setNewTemplate({
      title: '',
      category: 'Housekeeping',
      targetRole: 'All',
      recurrence: 'Daily',
      items: ['Check floor hygiene', 'Refill soap dispensers']
    });
    setMode('create');
  };

  const handleEdit = (tpl: StoreTemplate) => {
    setEditingTemplateId(tpl.id);
    setNewTemplate({
      title: tpl.title,
      category: tpl.category,
      targetRole: tpl.targetRole,
      recurrence: tpl.recurrence,
      items: [...tpl.items]
    });
    setMode('edit');
  };

  const handleSave = async () => {
    if (!newTemplate.title) return;

    const templateData = {
      title: newTemplate.title,
      category: newTemplate.category,
      targetRole: newTemplate.targetRole,
      recurrence: newTemplate.recurrence,
      items: newTemplate.items.filter(i => i.trim()),
      isDraft: false
    };

    if (mode === 'edit' && editingTemplateId) {
      await updateTemplate(editingTemplateId, templateData);
    } else {
      await addTemplate(templateData);
    }

    setMode('browse');
    setEditingTemplateId(null);
  };

  const handleDelete = async (id: string) => {
    await deleteTemplate(id);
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

  if (mode === 'create' || mode === 'edit') {
    return (
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <button onClick={() => setMode('browse')} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors text-xs font-bold uppercase tracking-widest">
            <ChevronLeft size={16} /> {mode === 'edit' ? 'Cancel Edit' : 'Back to Templates'}
          </button>
          <button
            onClick={handleSave}
            disabled={!newTemplate.title}
            className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground text-xs font-bold uppercase tracking-widest shadow-sm transition-all font-inter"
          >
            {mode === 'edit' ? 'Update Template' : 'Save Template'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            {/* Info Section */}
            <section className="p-6 rounded-2xl bg-card border border-border space-y-6 shadow-sm">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-border pb-4">General Information</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="template-title" className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Template Title</label>
                  <input
                    id="template-title"
                    type="text"
                    placeholder="e.g., ICU Morning Sterilization"
                    value={newTemplate.title}
                    onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-400 shadow-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="template-category" className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Category</label>
                    <select
                      id="template-category"
                      value={newTemplate.category}
                      onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 outline-none appearance-none shadow-sm"
                    >
                      <option value="Housekeeping">Housekeeping</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="template-recurrence" className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Recurrence</label>
                    <select
                      id="template-recurrence"
                      value={newTemplate.recurrence}
                      onChange={(e) => setNewTemplate({ ...newTemplate, recurrence: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 outline-none appearance-none shadow-sm"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Shift">Every Shift</option>
                      <option value="Weekly">Weekly</option>
                      <option value="On-Demand">On-Demand</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="template-role" className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 block">Target Role (Specialization)</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setNewTemplate({ ...newTemplate, targetRole: 'All' })}
                      className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all border",
                        newTemplate.targetRole === 'All'
                          ? "bg-primary border-primary text-primary-foreground shadow-md"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      Any Role
                    </button>
                    {STAFF_SUB_ROLES.map(role => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setNewTemplate({ ...newTemplate, targetRole: role })}
                        className={cn(
                          "px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all border",
                          newTemplate.targetRole === role
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-md"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        )}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-slate-400 mt-2 italic">
                     This checklist will only be dispatched to workers with the selected specialization.
                  </p>
                </div>
              </div>
            </section>

            {/* Items Section */}
            <section className="p-6 rounded-2xl bg-card border border-border space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Checklist Items</h3>
                <button onClick={addItem} className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1 text-[10px] font-black uppercase">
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
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-primary/20 outline-none transition-all placeholder:text-slate-400 shadow-sm"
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
        </div>
      </div>
    );
  }

  if (loading && templates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Loading Digitalized Flows...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-inter placeholder:text-slate-400 shadow-sm"
            />
          </div>
          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => setView('grid')}
              className={cn("p-1.5 rounded-lg transition-all", view === 'grid' ? "bg-primary text-primary-foreground shadow-sm" : "text-slate-500 hover:text-slate-900")}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setView('list')}
              className={cn("p-1.5 rounded-lg transition-all", view === 'list' ? "bg-primary text-primary-foreground shadow-sm" : "text-slate-500 hover:text-slate-900")}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        {isAdmin && (
          <button onClick={handleCreate} className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm transition-all font-inter">
            <PlusCircle size={16} /> Create Template
          </button>
        )}
      </div>

      {isAdmin && assignments.some(a => a.isOverdue) && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-4 shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0 mt-0.5">
            <Activity size={20} className="animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-rose-900 leading-tight mb-1">Critical: Overdue Tasks Detected</h4>
            <p className="text-xs text-rose-700 leading-relaxed max-w-2xl">
               Active assignments that have breached their completion timing.
            </p>
          </div>
          <button
            onClick={() => setShowOnlyOverdue(!showOnlyOverdue)}
            className={cn(
              "ml-auto px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all shadow-sm",
              showOnlyOverdue
                ? "bg-white text-rose-600 border border-rose-200"
                : "bg-rose-600 hover:bg-rose-700 text-white"
            )}
          >
            {showOnlyOverdue ? 'Show All' : 'Review Assignments'}
          </button>
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTemplates.map((tpl) => (
            <div key={tpl.id} className="p-6 rounded-2xl bg-card border border-border group hover:border-primary/30 transition-all shadow-sm relative overflow-hidden flex flex-col min-h-[300px]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -z-10 group-hover:bg-primary/10 transition-colors" />

              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-400 group-hover:scale-110 transition-transform">
                  <ClipboardCheck size={24} />
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                    tpl.isDraft ? "text-slate-500 border-slate-200 bg-slate-50" : "text-emerald-700 border-emerald-200 bg-emerald-50"
                  )}>
                    {tpl.isDraft ? 'Draft' : 'Active'}
                  </span>
                </div>
              </div>

              <h3 className="font-bold text-slate-900 text-lg mb-1">{tpl.title}</h3>
              <div className="flex items-center gap-2 mb-6">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{tpl.category}</p>
                <span className={cn(
                  "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                  tpl.targetRole === 'All' ? "bg-slate-100 text-slate-600" : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                )}>
                  {tpl.targetRole === 'All' ? 'Global' : tpl.targetRole}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <button
                  onClick={() => setExpandedTpl(expandedTpl === tpl.id ? null : tpl.id)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all text-[10px] font-black uppercase tracking-widest shadow-sm",
                    expandedTpl === tpl.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:border-primary/30 hover:text-primary"
                  )}
                >
                  <Eye size={14} />
                  {expandedTpl === tpl.id ? 'Close Points' : 'View Points'}
                </button>
                {isAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(tpl)}
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all shadow-sm"
                      title="Edit Template"
                    >
                      <Edit size={16} className="rotate-45" /> {/* Use a pen icon or similar if available, or stay simple */}
                    </button>
                    <button
                      onClick={() => handleDelete(tpl.id)}
                      title="Delete Template"
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-sm"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              {expandedTpl === tpl.id && (
                <div className="mt-6 pt-6 border-t border-slate-100 animate-in fade-in slide-in-from-top-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Checklist Items</h4>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                    {tpl.items?.map((item, idx) => (
                      <div key={`${tpl.id}-item-${idx}`} className="flex items-start gap-3 p-2 rounded-lg bg-slate-50 border border-slate-100 group/item hover:bg-white hover:border-primary/20 transition-all">
                        <span className="w-5 h-5 rounded bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover/item:text-primary transition-colors mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-xs text-slate-700 leading-tight py-0.5">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                <DispatchPicker templateId={tpl.id} assignments={assignments} assignDispatch={assignDispatch} />
              </div>
            </div>
          ))}

          {/* create new checklist button */}
          <button
            onClick={handleCreate}
            className="p-6 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-slate-50 hover:border-primary/30 transition-all min-h-[300px]"
          >
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:text-primary transition-all font-inter border border-slate-100 shadow-sm">
              <PlusCircle size={32} />
            </div>
            <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-900 font-inter">Create New Checklist</p>
          </button>
        </div>
      ) : (
        /* List View */
        <div className="rounded-2xl bg-card border border-border overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-border bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Template</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Recurrence</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTemplates.map(tpl => (
                <React.Fragment key={tpl.id}>
                  <tr className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 text-sm">{tpl.title}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{tpl.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded border border-primary/20">{tpl.recurrence}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-1.5 h-1.5 rounded-full", tpl.isDraft ? "bg-slate-500" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]")} />
                        <span className="text-xs font-medium uppercase text-slate-400">{tpl.isDraft ? 'Draft' : 'Active'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setExpandedTpl(expandedTpl === tpl.id ? null : tpl.id)}
                          className={cn(
                            "p-2 rounded-lg transition-all",
                            expandedTpl === tpl.id ? "bg-slate-900 text-white" : "hover:bg-slate-100 text-primary"
                          )}
                          title="View Points"
                        >
                          <Eye size={16} />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => handleEdit(tpl)}
                              className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-primary transition-all"
                              title="Edit"
                            >
                              <Plus size={16} className="rotate-45" />
                            </button>
                            <button
                              onClick={() => handleDelete(tpl.id)}
                              className="p-2 hover:bg-rose-50 rounded-lg text-rose-600 transition-all"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedTpl === tpl.id && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={4} className="px-6 py-6 transition-all animate-in fade-in slide-in-from-top-2">
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                          {tpl.items?.map((item, idx) => (
                            <div key={`${tpl.id}-item-${idx}`} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-100 shadow-sm group/item">
                              <span className="w-5 h-5 rounded bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover/item:text-primary transition-colors mt-0.5">
                                {idx + 1}
                              </span>
                              <p className="text-xs text-slate-700 leading-tight py-0.5">{item}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Implicit Context Auto-Dispatch</span>
                          <DispatchPicker templateId={tpl.id} assignments={assignments} assignDispatch={assignDispatch} />
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Summary Stats */}
      <div className="w-fit p-6 rounded-2xl bg-card border border-border flex items-center gap-8 shadow-sm">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-inter">Digitalized Flows</span>
          <span className="text-2xl font-black text-slate-900">{templates.length}</span>
        </div>
        <div className="w-[1px] h-10 bg-slate-200" />
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-inter">Active Assignments</span>
          <span className="text-2xl font-black text-primary">{assignments.filter(a => a.status !== 'completed').length}</span>
        </div>
      </div>
    </div>
  );
};
