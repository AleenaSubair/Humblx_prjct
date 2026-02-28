import { create } from 'zustand'

interface UIState {
  isSidebarOpen: boolean
  activeSection: string
  setActiveSection: (section: string) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  activeSection: 'Dashboard',
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  setActiveSection: (section) => set({ activeSection: section }),
}))
