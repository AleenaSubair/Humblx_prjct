import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { StaffSubRole } from '../data/staff';

export interface ChecklistTemplate {
  id: string;
  _id: string; 
  title: string;
  category: 'Housekeeping';
  targetRole: StaffSubRole | 'All';
  itemsCount: number;
  recurrence: 'Daily' | 'Shift' | 'Weekly' | 'On-Demand';
  lastUpdated: string;
  isDraft: boolean;
  items: string[];
}

export interface ChecklistAssignment {
  id: string;
  _id: string;
  templateId: string | ChecklistTemplate;
  staffId: string;
  location: string;
  status: 'pending' | 'wip' | 'completed';
  startedAt?: string;
  completedAt?: string;
  responses: Array<{
    itemText: string;
    isChecked: boolean;
    timestamp?: string;
  }>;
  isOverdue: boolean;
  createdAt: string;
}

interface ChecklistState {
  templates: ChecklistTemplate[];
  assignments: ChecklistAssignment[];
  loading: boolean;
  error: string | null;
  addTemplate: (template: Partial<ChecklistTemplate>) => Promise<void>;
  updateTemplate: (id: string, updates: Partial<ChecklistTemplate>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  dispatchChecklist: (assignment: Partial<ChecklistAssignment>) => Promise<void>;
  updateAssignment: (id: string, updates: Partial<ChecklistAssignment>) => Promise<void>;
  refreshAll: () => Promise<void>;
}

const ChecklistContext = createContext<ChecklistState | undefined>(undefined);

const API_BASE = 'http://localhost:5000/api/checklists';

export const ChecklistProvider = ({ children }: { children: React.ReactNode }) => {
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [assignments, setAssignments] = useState<ChecklistAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [tplRes, assignRes] = await Promise.all([
        fetch(`${API_BASE}/templates`),
        fetch(`${API_BASE}/assignments`)
      ]);

      if (!tplRes.ok || !assignRes.ok) throw new Error('Failed to fetch checklist data');

      const tplData = await tplRes.json();
      const assignData = await assignRes.json();

      setTemplates(tplData.map((t: any) => ({
        ...t,
        id: t._id,
        itemsCount: t.items?.length || 0,
        lastUpdated: new Date(t.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ago'
      })));

      setAssignments(assignData.map((a: any) => ({
        ...a,
        id: a._id
      })));

      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const addTemplate = async (templateData: any) => {
    try {
      const response = await fetch(`${API_BASE}/templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateData),
      });
      if (response.ok) fetchAll();
    } catch (err) {
      console.error('Error adding template:', err);
    }
  };

  const updateTemplate = async (id: string, updates: any) => {
    try {
      const response = await fetch(`${API_BASE}/templates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) fetchAll();
    } catch (err) {
      console.error('Error updating template:', err);
    }
  };

  const deleteTemplate = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE}/templates/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchAll();
    } catch (err) {
      console.error('Error deleting template:', err);
    }
  };

  const dispatchChecklist = async (assignmentData: any) => {
    try {
      const response = await fetch(`${API_BASE}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assignmentData),
      });
      if (response.ok) fetchAll();
    } catch (err) {
      console.error('Error dispatching checklist:', err);
    }
  };

  const updateAssignment = async (id: string, updates: any) => {
    try {
      const response = await fetch(`${API_BASE}/assignments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) fetchAll();
    } catch (err) {
      console.error('Error updating assignment:', err);
    }
  };

  const value = useMemo(() => ({
    templates,
    assignments,
    loading,
    error,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    dispatchChecklist,
    updateAssignment,
    refreshAll: fetchAll
  }), [templates, assignments, loading, error]);

  return (
    <ChecklistContext.Provider value={value}>
      {children}
    </ChecklistContext.Provider>
  );
};

export const useChecklistStore = () => {
  const context = useContext(ChecklistContext);
  if (!context) throw new Error('useChecklistStore must be used within a ChecklistProvider');
  return context;
};
