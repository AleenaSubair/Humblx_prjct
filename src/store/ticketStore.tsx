import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Department = 'Housekeeping';
export type TicketStatus = 'reported' | 'dept_assigned' | 'worker_assigned' | 'wip' | 'verified';

export interface Ticket {
  id: string;
  title: string;
  room: string;
  zone: string;
  targetRole: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedToDeptHead: string;
  assignedToWorker: string;
  time: string;
  status: TicketStatus;
  department: Department;
  lastActionBy?: 'admin' | 'worker';
}

export interface FeedbackItem {
  id: string;
  user: string;
  rating: number;
  sentiment: 'positive' | 'neutral' | 'negative';
  category: string;
  text: string;
  date: string;
  time: string;
  aiSuggestedDept?: Department;
}

const API_URL = 'http://localhost:5000/api/tickets';

interface TicketState {
  tickets: Ticket[];
  feedbacks: FeedbackItem[];
  loading: boolean;
  error: string | null;
  addTicket: (ticket: Omit<Ticket, 'id' | 'time'>) => Promise<void>;
  deleteTicket: (id: string, reason?: string) => Promise<void>;
  assignToDeptHead: (id: string, deptHeadName: string) => Promise<void>;
  assignToWorker: (id: string, workerName: string) => Promise<void>;
  markWip: (id: string, source?: 'admin' | 'worker') => Promise<void>;
  markVerified: (id: string, source?: 'admin' | 'worker') => Promise<void>;
  addFeedback: (feedback: Omit<FeedbackItem, 'id' | 'date' | 'time' | 'aiSuggestedDept'>) => void;
  refreshTickets: () => Promise<void>;
}

const TicketContext = createContext<TicketState | undefined>(undefined);

export const TicketProvider = ({ children }: { children: React.ReactNode }) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch tickets');
      const data = await response.json();
      setTickets(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    
    // Set up polling interval (e.g., every 10 seconds)
    const intervalId = setInterval(fetchTickets, 10000);
    
    // Clean up on unmount
    return () => clearInterval(intervalId);
  }, []);

  const addTicket = async (ticketData: any) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...ticketData, time: 'Just now' }),
      });
      if (response.ok) fetchTickets();
    } catch (err) {
      console.error('Error adding ticket:', err);
    }
  };

  const updateTicketOnServer = async (id: string, updates: any) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) fetchTickets();
    } catch (err) {
      console.error('Error updating ticket:', err);
    }
  };

  const deleteTicket = async (id: string, reason: string = 'No reason provided') => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { 
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (response.ok) fetchTickets();
    } catch (err) {
      console.error('Error deleting ticket:', err);
    }
  };

  const assignToDeptHead = useCallback(async (id: string, deptHeadName: string) => {
    await updateTicketOnServer(id, { assignedToDeptHead: deptHeadName, status: 'dept_assigned' });
  }, []);

  const assignToWorker = useCallback(async (id: string, workerName: string) => {
    await updateTicketOnServer(id, { assignedToWorker: workerName, status: 'worker_assigned' });
  }, []);

  const markWip = useCallback(async (id: string, source: 'admin' | 'worker' = 'admin') => {
    await updateTicketOnServer(id, { status: 'wip', lastActionBy: source });
  }, []);

  const markVerified = useCallback(async (id: string, source: 'admin' | 'worker' = 'admin') => {
    await updateTicketOnServer(id, { status: 'verified', lastActionBy: source });
  }, []);

  const addFeedback = useCallback((feedbackData: any) => {
    // Feedback logic stays local for now, but creates backend tickets
    const now = new Date();
    const triage = { dept: 'Housekeeping', priority: 'medium', role: 'General Cleaner' }; // Simple triage logic

    const newFeedback: FeedbackItem = {
      ...feedbackData,
      id: Math.random().toString(36).substring(2, 11),
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      aiSuggestedDept: 'Housekeeping'
    };

    setFeedbacks(prev => [newFeedback, ...prev]);

    if (feedbackData.sentiment === 'negative') {
        addTicket({
            title: `AI Triage: ${feedbackData.text.substring(0, 40)}`,
            room: feedbackData.category,
            zone: feedbackData.category.includes('Ward') ? feedbackData.category.split(' - ')[0] : feedbackData.category,
            targetRole: triage.role,
            priority: triage.priority as any,
            assignedToDeptHead: 'Unassigned',
            assignedToWorker: 'Unassigned',
            status: 'reported',
            department: triage.dept as any,
        });
    }
  }, []);

  return (
    <TicketContext.Provider value={{ 
      tickets, feedbacks, loading, error, 
      addTicket, deleteTicket, assignToDeptHead, assignToWorker, 
      markWip, markVerified, addFeedback, refreshTickets: fetchTickets 
    }}>
      {children}
    </TicketContext.Provider>
  );
};

export const useTicketStore = () => {
  const context = useContext(TicketContext);
  if (!context) throw new Error('useTicketStore must be used within a TicketProvider');
  return context;
};