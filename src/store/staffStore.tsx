
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { StaffMember } from '../data/staff';

interface StaffState {
  staffMembers: StaffMember[];
  loading: boolean;
  error: string | null;
  addStaff: (staff: Omit<StaffMember, 'id'>) => Promise<void>;
  updateStaff: (id: string, updates: Partial<StaffMember>) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  refreshStaff: () => Promise<void>;
}

const StaffContext = createContext<StaffState | undefined>(undefined);

const API_URL = 'http://localhost:5000/api/staff';

export const StaffProvider = ({ children }: { children: React.ReactNode }) => {
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch staff');
      const data = await response.json();
      setStaffMembers(data.map((item: any) => ({ ...item, id: item.staffId || item._id })));
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const addStaff = async (staff: Omit<StaffMember, 'id'>) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staff),
      });
      if (response.ok) fetchStaff();
    } catch (err) {
      console.error('Error adding staff:', err);
    }
  };

  const updateStaff = async (id: string, updates: Partial<StaffMember>) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) fetchStaff();
    } catch (err) {
      console.error('Error updating staff:', err);
    }
  };

  const deleteStaff = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchStaff();
    } catch (err) {
      console.error('Error deleting staff:', err);
    }
  };

  const value = useMemo(() => ({ 
    staffMembers, 
    loading, 
    error, 
    addStaff, 
    updateStaff, 
    deleteStaff,
    refreshStaff: fetchStaff 
  }), [staffMembers, loading, error]);

  return (
    <StaffContext.Provider value={value}>
      {children}
    </StaffContext.Provider>
  );
};

export const useStaffStore = () => {
  const context = useContext(StaffContext);
  if (!context) throw new Error('useStaffStore must be used within a StaffProvider');
  return context;
};
