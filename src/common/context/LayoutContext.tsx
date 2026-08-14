import { createContext, useContext, useState, type ReactNode } from 'react'

interface LayoutContextValue {
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
  toggleSidebar: () => void
  toggleMobileSidebar: () => void
  closeMobileSidebar: () => void
}

const LayoutContext = createContext<LayoutContextValue | null>(null)

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const value: LayoutContextValue = {
    sidebarCollapsed,
    mobileSidebarOpen,
    toggleSidebar: () => setSidebarCollapsed((prev) => !prev),
    toggleMobileSidebar: () => setMobileSidebarOpen((prev) => !prev),
    closeMobileSidebar: () => setMobileSidebarOpen(false),
  }

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
}

export function useLayout(): LayoutContextValue {
  const ctx = useContext(LayoutContext)
  if (!ctx) {
    throw new Error('useLayout must be used within a LayoutProvider')
  }
  return ctx
}
