import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface ServiceRequest {
  _id: string;
  staffId: string;
  staffName?: string;
  type: string;
  details: string;
  status: 'pending' | 'dept_assigned' | 'worker_assigned' | 'in_progress' | 'completed' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  department?: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  assignedAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

interface ServiceRequestState {
  serviceRequests: ServiceRequest[];
  loading: boolean;
  error: string | null;
  assignDepartment: (id: string, department: string) => Promise<void>;
  assignWorker: (id: string, workerId: string, workerName: string) => Promise<void>;
  refreshRequests: () => Promise<void>;
}

const ServiceRequestContext = createContext<ServiceRequestState | undefined>(undefined);

const API_URL = 'http://localhost:5000/api/service-requests';

export const ServiceRequestProvider = ({ children }: { children: React.ReactNode }) => {
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch service requests');
      const data = await response.json();
      setServiceRequests(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    
    // Auto-refresh every 10 seconds for live updates
    const interval = setInterval(() => {
      fetchRequests();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const assignDepartment = async (id: string, department: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}/assign-department`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ department }),
      });
      if (response.ok) fetchRequests();
      else throw new Error('Failed to assign department');
    } catch (err) {
      console.error('Error assigning department:', err);
    }
  };

  const assignWorker = async (id: string, workerId: string, workerName: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}/assign-worker`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workerId, workerName }),
      });
      if (response.ok) fetchRequests();
      else throw new Error('Failed to assign worker');
    } catch (err) {
      console.error('Error assigning worker:', err);
    }
  };

  const value = useMemo(() => ({
    serviceRequests,
    loading,
    error,
    assignDepartment,
    assignWorker,
    refreshRequests: fetchRequests,
  }), [serviceRequests, loading, error]);

  return (
    <ServiceRequestContext.Provider value={value}>
      {children}
    </ServiceRequestContext.Provider>
  );
};

export const useServiceRequestStore = () => {
  const context = useContext(ServiceRequestContext);
  if (!context) throw new Error('useServiceRequestStore must be used within a ServiceRequestProvider');
  return context;
};
