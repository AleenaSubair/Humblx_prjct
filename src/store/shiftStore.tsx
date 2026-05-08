import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface Shift {
  id: string;
  staffId: string;
  weekStart: string; // ISO date string for Monday of the week
  name: string;
  subRole: string;
  day: string;
  time: string;
  type: string;
  zone: string;
  color: string;
}

interface ShiftState {
  shifts: Shift[];
  loading: boolean;
  error: string | null;
  currentWeekStart: string; // ISO date string
  setWeekStart: (weekStart: string) => void;
  addShifts: (newShifts: Omit<Shift, 'id'>[]) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  refreshShifts: () => Promise<void>;
}

const ShiftContext = createContext<ShiftState | undefined>(undefined);

const API_URL = 'http://localhost:5000/api/shifts';

// Helper: get ISO string for Monday of the current week
const getMondayOfCurrentWeek = (): string => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString();
};

export const ShiftProvider = ({ children }: { children: React.ReactNode }) => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentWeekStart, setCurrentWeekStart] = useState<string>(getMondayOfCurrentWeek());

  const fetchShifts = async (weekStart?: string) => {
    try {
      setLoading(true);
      const week = weekStart || currentWeekStart;
      const url = `${API_URL}?weekStart=${encodeURIComponent(week)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch shifts');
      const data = await response.json();
      setShifts(data.map((s: any) => ({ ...s, id: s._id })));
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShifts(currentWeekStart);
  }, [currentWeekStart]);

  const setWeekStart = (weekStart: string) => {
    setCurrentWeekStart(weekStart);
  };

  const addShifts = async (newShifts: Omit<Shift, 'id'>[]) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newShifts),
      });
      if (response.ok) fetchShifts(currentWeekStart);
    } catch (err) {
      console.error('Error adding shifts:', err);
    }
  };

  const deleteShift = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchShifts(currentWeekStart);
    } catch (err) {
      console.error('Error deleting shift:', err);
    }
  };

  const value = useMemo(() => ({
    shifts,
    loading,
    error,
    currentWeekStart,
    setWeekStart,
    addShifts,
    deleteShift,
    refreshShifts: () => fetchShifts(currentWeekStart),
  }), [shifts, loading, error, currentWeekStart]);

  return (
    <ShiftContext.Provider value={value}>
      {children}
    </ShiftContext.Provider>
  );
};

export const useShiftStore = () => {
  const context = useContext(ShiftContext);
  if (!context) throw new Error('useShiftStore must be used within a ShiftProvider');
  return context;
};
