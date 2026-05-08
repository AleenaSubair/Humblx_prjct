import React, { createContext, useContext, useState } from 'react';

interface UIState {
  isSidebarOpen: boolean;
  activeSection: string;
  activeTab: string;
  setActiveSection: (section: string) => void;
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

const UIContext = createContext<UIState | undefined>(undefined);

interface UIProviderProps {
  children: React.ReactNode;
}

export const UIProvider = ({ children }: UIProviderProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('Dashboard');
  const [activeTab, setActiveTab] = useState('General');

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  const setSidebarOpen = (open: boolean) => setIsSidebarOpen(open);

  return (
    <UIContext.Provider value={{
      isSidebarOpen,
      activeSection,
      activeTab,
      setActiveSection,
      setActiveTab,
      toggleSidebar,
      setSidebarOpen
    }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUIStore = () => {
  const context = useContext(UIContext);
  if (!context) throw new Error('useUIStore must be used within a UIProvider');
  return context;
};
