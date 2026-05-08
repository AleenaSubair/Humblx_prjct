import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface LeaveApplication {
  _id: string;
  staffId: string;
  email?: string;
  fullName?: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminNote?: string;
  appliedAt: string;
  reviewedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

const API_URL = 'http://localhost:5000/api/leaves';

interface LeaveState {
  leaves: LeaveApplication[];
  loading: boolean;
  error: string | null;
  approveLeave: (id: string, adminNote?: string) => Promise<void>;
  rejectLeave: (id: string, adminNote?: string) => Promise<void>;
  refreshLeaves: () => Promise<void>;
}

const LeaveContext = createContext<LeaveState | undefined>(undefined);

export const LeaveProvider = ({ children }: { children: React.ReactNode }) => {
  const [leaves, setLeaves] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaves = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch leave applications');
      const data = await response.json();
      setLeaves(data);
      setError(null);
    } catch (err: any) {
      console.error('[LeaveStore] Fetch error:', err);
      setError(err.message);
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves(true);
    const intervalId = setInterval(() => fetchLeaves(false), 15000);
    return () => clearInterval(intervalId);
  }, []);

  const approveLeave = useCallback(async (id: string, adminNote?: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Approved', adminNote: adminNote || '' }),
      });
      if (response.ok) fetchLeaves();
    } catch (err) {
      console.error('Error approving leave:', err);
    }
  }, []);

  const rejectLeave = useCallback(async (id: string, adminNote?: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Rejected', adminNote: adminNote || '' }),
      });
      if (response.ok) fetchLeaves();
    } catch (err) {
      console.error('Error rejecting leave:', err);
    }
  }, []);

  return (
    <LeaveContext.Provider value={{
      leaves, loading, error,
      approveLeave, rejectLeave, refreshLeaves: fetchLeaves
    }}>
      {children}
    </LeaveContext.Provider>
  );
};

export const useLeaveStore = () => {
  const context = useContext(LeaveContext);
  if (!context) throw new Error('useLeaveStore must be used within a LeaveProvider');
  return context;
};
