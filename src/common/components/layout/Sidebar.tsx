import { NavLink, Link } from 'react-router-dom'
import { cn } from '@/common/utils/cn'
import { useLayout } from '@/common/context/LayoutContext'
import { useScope } from '@/common/context/ScopeContext'
import { Badge } from '@/common/components/ui/Badge'
import { Avatar } from '@/common/components/ui/Avatar'
import { LogoMark } from '@/common/components/ui/Logo'
import type { NavSection } from '@/common/types'
import { href } from '@/superadmin/config/paths'

export function Sidebar({ sections }: { sections: NavSection[] }) {
  const { sidebarCollapsed, mobileSidebarOpen, closeMobileSidebar } = useLayout()
  const { country, label, profile, isGlobal, setWorkspace } = useScope()

  const visibleSections = sections.filter(
    (section) => isGlobal || section.title !== 'Super Admin',
  )

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-ink/50 transition-opacity duration-300 lg:hidden',
          mobileSidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={closeMobileSidebar}
        aria-hidden
      />

      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-40 flex w-1/3 min-w-[170px] max-w-[100vw] flex-col overflow-hidden border-l border-line bg-white transition-transform duration-300 ease-in-out lg:static lg:left-0 lg:right-auto lg:w-64 lg:translate-x-0 lg:border-l-0 lg:border-r lg:transition-none',
          sidebarCollapsed && 'lg:w-20',
          mobileSidebarOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center gap-2.5 border-b border-line bg-gradient-to-r from-white via-white to-primary-50/60 px-5',
            sidebarCollapsed && 'lg:justify-center lg:px-0',
          )}
        >
          <LogoMark className="h-9 w-9" />
          {!sidebarCollapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">Sewa Direct</p>
              <p className="truncate text-[11px] text-muted">
                {isGlobal ? 'Local Service Marketplace' : `${profile.flag} ${country} Console`}
              </p>
            </div>
          ) : null}
          <button
            onClick={closeMobileSidebar}
            aria-label="Close menu"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink lg:hidden"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-3 border-b border-line bg-surface/60 px-3 py-3 lg:hidden">
          <div className="relative shrink-0">
            <Avatar name={profile.name} src={profile.image} size="md" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{profile.name}</p>
            <p className="truncate text-[11px] text-muted">{profile.badge}</p>
          </div>
          <span className="text-muted/60">›</span>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {visibleSections.map((section) => (
            <div key={section.title}>
              {!sidebarCollapsed ? (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {section.title}
                </p>
              ) : null}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end ?? item.to === '/'}
                    onClick={closeMobileSidebar}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        sidebarCollapsed && 'lg:justify-center lg:px-0',
                        isActive
                          ? 'bg-primary-50 text-primary-700 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.15)]'
                          : 'text-muted hover:bg-surface hover:text-ink',
                      )
                    }
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    {({ isActive }) => (
                      <>
                        <span className="shrink-0">{item.icon}</span>
                        {!sidebarCollapsed ? (
                          <>
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.badge ? <Badge tone="info">{item.badge}</Badge> : null}
                            <span className="shrink-0 text-muted/60 opacity-60 transition-opacity group-hover:opacity-100 lg:opacity-0">›</span>
                          </>
                        ) : null}
                        {!sidebarCollapsed && isActive ? (
                          <span
                            aria-hidden
                            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary-600"
                          />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          {!isGlobal ? (
            <Link
              to={href(`/countries/${profile.countryCode}`)}
              className={cn(
                'mb-2 flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 transition-colors hover:bg-primary-100',
                sidebarCollapsed && 'lg:justify-center lg:px-0',
              )}
            >
              <span className="text-base">{profile.flag}</span>
              {!sidebarCollapsed ? (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-primary-800">{label} dashboard</p>
                  <p className="truncate text-[11px] text-primary-600">Fully isolated tenant</p>
                </div>
              ) : null}
            </Link>
          ) : null}
          <div
            className={cn(
              'mb-2 flex items-center justify-between rounded-lg bg-surface px-3 py-2',
              sidebarCollapsed && 'lg:justify-center lg:px-0',
            )}
          >
            {!sidebarCollapsed ? (
              <>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  <span className={cn('h-1.5 w-1.5 rounded-full', country ? 'bg-emerald-500' : 'bg-primary-500')} />
                  Tenant: {label}
                </span>
                <Badge tone={country ? 'success' : 'info'}>{country ? 'Isolated' : 'Global'}</Badge>
              </>
            ) : null}
          </div>
          <div
            className={cn(
              'flex items-center gap-3 border-t border-line py-2 lg:hidden lg:border-t-0',
              sidebarCollapsed && 'lg:justify-center lg:px-0',
            )}
          >
            <Link
              to="/"
              onClick={() => {
                setWorkspace('global')
                closeMobileSidebar()
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <span className="shrink-0 text-base">⇤</span>
              Sign out
            </Link>
          </div>
          <div
            className={cn(
              'hidden items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface lg:flex',
              sidebarCollapsed && 'lg:justify-center lg:px-0',
            )}
          >
            <div className="relative shrink-0">
              <Avatar name={profile.name} src={profile.image} size="md" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
            </div>
            {!sidebarCollapsed ? (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{profile.name}</p>
                  <p className="truncate text-xs text-muted">{profile.badge}</p>
                </div>
                <span className="shrink-0 text-muted/60">›</span>
              </>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  )
}