import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLayout } from '@/common/context/LayoutContext'
import { href } from '@/superadmin/config/paths'
import { useScope, workspaceOptions } from '@/common/context/ScopeContext'
import { Avatar } from '@/common/components/ui/Avatar'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { ScopeSwitcher } from './ScopeSwitcher'
import { NotificationCenter } from './NotificationCenter'
import { GlobalSearch } from './GlobalSearch'
import { CollapseIcon, MenuIcon } from '@/common/components/icons'
import { cn } from '@/common/utils/cn'
import type { Workspace } from '@/common/context/ScopeContext'

export function Header() {
  const { toggleSidebar, toggleMobileSidebar } = useLayout()
  const { profile, workspace, setWorkspace, isGlobal } = useScope()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line bg-white/80 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="lg:hidden" onClick={toggleMobileSidebar} aria-label="Open menu">
          <MenuIcon />
        </Button>
        <Button variant="ghost" size="sm" className="hidden lg:inline-flex" onClick={toggleSidebar} aria-label="Toggle sidebar">
          <CollapseIcon />
        </Button>
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-1.5">
        <div className="hidden md:block">
          <ScopeSwitcher />
        </div>
        <div className="mx-2 hidden h-6 w-px bg-line sm:block" />
        <NotificationCenter />
        <div className="mx-2 hidden h-6 w-px bg-line sm:block" />

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full p-0.5 ring-2 ring-transparent transition-all hover:ring-primary-200 focus:outline-none"
            aria-label="Open profile menu"
          >
            <Avatar name={profile.name} src={profile.image} size="md" className="ring-2 ring-white" />
            <span className="hidden text-left xl:block">
              <span className="block max-w-[140px] truncate text-sm font-semibold leading-tight text-ink">
                {profile.name}
              </span>
              <span className="block text-[11px] leading-tight text-muted">{profile.badge}</span>
            </span>
            <svg width="10" height="10" viewBox="0 0 16 16" className="hidden text-muted xl:block">
              <path fill="currentColor" d="M8 11L2 5h12z" />
            </svg>
          </button>

          {open ? (
            <div className="absolute right-0 top-full mt-2 w-72 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
              <div className="flex items-center gap-3 bg-surface/70 px-4 py-4">
                <Avatar name={profile.name} src={profile.image} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{profile.name}</p>
                  <p className="truncate text-xs text-muted">{profile.role}</p>
                  <p className="truncate text-[11px] text-muted">{profile.email}</p>
                </div>
              </div>

              <div className="border-t border-line px-4 py-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Workspace isolation
                </p>
                <div className="space-y-1">
                  {workspaceOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setWorkspace(option.value as Workspace)
                        setOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                        workspace === option.value
                          ? 'bg-primary-50 font-medium text-primary-700'
                          : 'text-ink hover:bg-surface',
                      )}
                    >
                      {option.label}
                      {workspace === option.value ? (
                        <span className="text-primary-600">✓</span>
                      ) : (
                        <span className="text-[10px] text-muted">switch</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-line px-4 py-2">
                {!isGlobal ? (
                  <Link
                    to={href(`/countries/${profile.countryCode}`)}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-surface"
                  >
                    {profile.flag} Open {profile.country} dashboard →
                  </Link>
                ) : (
                  <Link
                    to={href('/superadmin')}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-surface"
                  >
                    🌐 Open Command Center →
                  </Link>
                )}
                <Link
                  to={href('/settings')}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-surface"
                >
                  ⚙ Settings
                </Link>
                <button
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                  onClick={() => {
                    setWorkspace('global')
                    setOpen(false)
                    navigate('/')
                  }}
                >
                  Sign out
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-line bg-surface/50 px-4 py-2">
                <Badge tone={profile.status === 'active' ? 'success' : 'neutral'}>{profile.status}</Badge>
                <span className="text-[11px] text-muted">{profile.lastActive}</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}