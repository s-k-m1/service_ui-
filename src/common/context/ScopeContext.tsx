import { createContext, useContext, type ReactNode } from 'react'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { profiles, type Profile } from '@/superadmin/data/profiles'

export type Workspace = 'global' | 'np' | 'in'

export const workspaceOptions: { value: Workspace; label: string }[] = [
  { value: 'global', label: 'Global (all countries)' },
  { value: 'np', label: '🇳🇵 Nepal' },
  { value: 'in', label: '🇮🇳 India' },
]

const currencyOf: Record<Workspace, { code: string; symbol: string; name: string }> = {
  global: { code: 'USD', symbol: '$', name: 'US Dollar' },
  np: { code: 'NPR', symbol: 'रू', name: 'Nepalese Rupee' },
  in: { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
}

interface ScopeContextValue {
  workspace: Workspace
  setWorkspace: (workspace: Workspace) => void
  country: 'Nepal' | 'India' | null
  countryCode: 'np' | 'in' | null
  label: string
  profile: Profile
  currency: { code: string; symbol: string; name: string }
  isGlobal: boolean
}

const ScopeContext = createContext<ScopeContextValue | null>(null)

export function ScopeProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useLocalStorage<Workspace>('scope-workspace', 'global')

  const country: 'Nepal' | 'India' | null =
    workspace === 'np' ? 'Nepal' : workspace === 'in' ? 'India' : null

  const value: ScopeContextValue = {
    workspace,
    setWorkspace,
    country,
    countryCode: workspace === 'np' || workspace === 'in' ? workspace : null,
    label: country ?? 'Global',
    profile: profiles[workspace],
    currency: currencyOf[workspace],
    isGlobal: workspace === 'global',
  }

  return <ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>
}

export function useScope(): ScopeContextValue {
  const ctx = useContext(ScopeContext)
  if (!ctx) {
    throw new Error('useScope must be used within a ScopeProvider')
  }
  return ctx
}
