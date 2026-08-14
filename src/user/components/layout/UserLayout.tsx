import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { themeOptions, useTheme } from '@/common/context/ThemeContext'
import { LogoMark } from '@/common/components/ui/Logo'
import { cn } from '@/common/utils/cn'

const tabs = [
  { label: 'Home', to: '/user' },
  { label: 'Services', to: '/user/services' },
  { label: 'Providers', to: '/user/providers' },
  { label: 'My Bookings', to: '/user/bookings' },
  { label: 'Rewards', to: '/user/rewards' },
  { label: 'KYC & Documents', to: '/user/kyc' },
  { label: 'Plans & Pricing', to: '/user/plans' },
  { label: 'Notifications', to: '/user/notifications' },
  { label: 'Help & Support', to: '/user/help' },
  { label: 'Profile', to: '/user/profile' },
  { label: 'Settings', to: '/user/settings' },
]

export function UserLayout() {
  const { theme, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex h-full flex-col">
      <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line bg-white/80 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-9 w-9" />
          <div>
            <p className="text-sm font-semibold text-ink">Sewa Direct</p>
            <p className="hidden text-[11px] text-muted sm:block">Customer dashboard</p>
          </div>
        </div>

        <nav className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto md:flex">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/user'}
              className={({ isActive }) =>
                cn(
                  'shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-primary-600 text-white' : 'text-muted hover:bg-surface hover:text-ink',
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <select
            value={theme}
            onChange={(event) => setTheme(event.target.value as typeof theme)}
            className="hidden h-9 rounded-lg border border-line bg-white px-2 text-sm text-ink outline-none transition-colors focus:border-primary-500 sm:block"
            title="Display mode"
          >
            {themeOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-lg text-ink transition-colors hover:border-primary-300 md:hidden"
          >
            {menuOpen ? '✕' : '≡'}
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div
          className="fixed inset-0 z-30 bg-ink/50 transition-opacity md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-40 flex w-1/3 min-w-[170px] max-w-[100vw] flex-col overflow-hidden border-l border-line bg-white transition-transform duration-300 ease-in-out md:hidden',
          menuOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line px-5">
          <LogoMark className="h-9 w-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">Sewa Direct</p>
            <p className="truncate text-[11px] text-muted">Customer dashboard</p>
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-3 border-b border-line bg-surface/50 px-3 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
            U
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">Customer</p>
            <p className="truncate text-[11px] text-muted">Sewa Direct user</p>
          </div>
          <span className="text-muted">›</span>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">Menu</p>
            <div className="space-y-0.5">
              {tabs.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.to === '/user'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary-600 text-white shadow-sm shadow-primary-200'
                        : 'text-muted hover:bg-surface hover:text-ink',
                    )
                  }
                >
                  <span className="min-w-0 flex-1 truncate">{tab.label}</span>
                  <span className="text-muted/60">›</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <span className="shrink-0 text-base">⇤</span>
            Sign out
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-white px-6 py-4">
        <p className="text-xs text-muted">
          Sewa Direct — book trusted local services near you. Help: support@sewadirect.app · +977-1-4000000
        </p>
      </footer>
    </div>
  )
}