import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { LayoutProvider } from '@/common/context/LayoutContext'
import { ScopeProvider } from '@/common/context/ScopeContext'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import type { NavSection } from '@/common/types'

export function AppLayout({ sections }: { sections: NavSection[] }) {
  return (
    <ScopeProvider>
      <LayoutProvider>
        <div className="flex h-full">
          <Sidebar sections={sections} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <main className="flex-1 overflow-y-auto p-4 sm:p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </LayoutProvider>
    </ScopeProvider>
  )
}

interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}