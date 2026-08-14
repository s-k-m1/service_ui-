import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/common/utils/cn'
import { consoleHref } from '@/superadmin/config/paths'
import { Badge } from '@/common/components/ui/Badge'
import { Select } from '@/common/components/ui/Select'
import { Toggle } from '@/common/components/ui/Toggle'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { BellIcon, SearchIcon } from '@/common/components/icons'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import {
  nextIncomingNotification,
  notificationTypeLabels,
  seedNotifications,
  type AppNotification,
  type NotificationType,
} from '@/superadmin/data/notifications'

const typeTone: Record<NotificationType, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  system: 'neutral',
  booking: 'info',
  finance: 'success',
  trust: 'danger',
  location: 'warning',
}

const SNOOZE_OPTIONS = [
  { value: '15', label: '15 minutes' },
  { value: '60', label: '1 hour' },
  { value: '240', label: '4 hours' },
]

export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const now = context.currentTime
    const notes = [880, 1174.66]
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, now + index * 0.18)
      gain.gain.exponentialRampToValueAtTime(0.12, now + index * 0.18 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.18 + 0.22)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(now + index * 0.18)
      oscillator.stop(now + index * 0.18 + 0.24)
    })
    window.setTimeout(() => void context.close(), 1200)
  } catch {
    // audio unavailable; ignore
  }
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const inAdmin = location.pathname.startsWith('/admin')
  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications)
  const [tab, setTab] = useState<'all' | 'reminders'>('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [soundEnabled, setSoundEnabled] = useLocalStorage('notifications-sound', true)
  const [autoFeed, setAutoFeed] = useLocalStorage('notifications-auto-feed', false)
  const rootRef = useRef<HTMLDivElement>(null)

  const sort = useSort<AppNotification>(
    [
      { value: 'time', label: 'Time', compare: (a, b) => a.time.localeCompare(b.time) },
      { value: 'title', label: 'Title', compare: (a, b) => a.title.localeCompare(b.title) },
      { value: 'type', label: 'Type', compare: (a, b) => a.type.localeCompare(b.type) },
      { value: 'read', label: 'Status', compare: (a, b) => Number(a.read) - Number(b.read) },
    ],
    'time',
    'desc',
  )

  const inbox = useMemo(
    () => notifications.filter((item) => !item.reminderAt),
    [notifications],
  )
  const reminders = useMemo(
    () => notifications.filter((item) => item.reminderAt),
    [notifications],
  )
  const unreadCount = inbox.filter((item) => !item.read).length

  const visible = useMemo(() => {
    const base = tab === 'all' ? inbox : reminders
    const scoped = base.filter((item) => typeFilter === 'all' || item.type === typeFilter)
      .filter((item) => !unreadOnly || !item.read)
      .filter((item) => query === '' || item.title.toLowerCase().includes(query.toLowerCase()) || item.body.toLowerCase().includes(query.toLowerCase()))
    return sortRows(scoped, sort.options, sort.key, sort.direction)
  }, [tab, inbox, reminders, typeFilter, unreadOnly, query, sort.key, sort.direction])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (!autoFeed) return
    const incoming = window.setInterval(() => {
      setNotifications((prev) => {
        const fresh = nextIncomingNotification()
        if (soundEnabled) playNotificationChime()
        return [fresh, ...prev]
      })
    }, 45000)
    return () => window.clearInterval(incoming)
  }, [soundEnabled, autoFeed])

  useEffect(() => {
    const ticker = window.setInterval(() => {
      setNotifications((prev) => {
        const due = prev.filter((item) => item.reminderAt && item.reminderAt <= Date.now())
        if (due.length === 0) return prev
        if (soundEnabled) playNotificationChime()
        return [
          ...due.map((item) => ({
            ...item,
            reminderAt: undefined,
            read: false,
            time: 'reminder due',
            title: `Reminder: ${item.title}`,
          })),
          ...prev.filter((item) => !due.includes(item)),
        ]
      })
    }, 15000)
    return () => window.clearInterval(ticker)
  }, [soundEnabled])

  const markAllRead = () =>
    setNotifications((prev) =>
      prev.map((item) => (item.reminderAt ? item : { ...item, read: true })),
    )

  const snooze = (id: string, minutes: number) =>
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, reminderAt: Date.now() + minutes * 60000 } : item)),
    )

  const cancelReminder = (id: string) =>
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, reminderAt: undefined } : item)),
    )

  const remove = (id: string) => setNotifications((prev) => prev.filter((item) => item.id !== id))

  return (
    <div className="relative" ref={rootRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-muted transition-colors hover:border-primary-300 hover:text-primary-600"
        aria-label={open ? 'Close notifications' : 'Open notifications'}
      >
        <BellIcon />
        {unreadCount > 0 ? (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-40 mt-2 flex w-[min(92vw,26rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Notifications</p>
              <p className="text-[11px] text-muted">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'} · {reminders.length} reminders
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={consoleHref('/notifications', inAdmin)}
                onClick={() => setOpen(false)}
                className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-50"
              >
                + New
              </Link>
              <button
                onClick={markAllRead}
                className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface"
              >
                Mark all read
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <div className="flex rounded-lg border border-line bg-white p-0.5">
              {(['all', 'reminders'] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={cn(
                    'rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors',
                    tab === key ? 'bg-primary-600 text-white' : 'text-muted hover:text-ink',
                  )}
                >
                  {key} {key === 'reminders' && reminders.length > 0 ? `(${reminders.length})` : ''}
                </button>
              ))}
            </div>
            <div className="relative ml-auto">
              <SearchIcon className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search…"
                className="h-8 w-32 rounded-lg border border-line bg-surface pl-7 pr-2 text-xs outline-none transition-colors placeholder:text-muted/70 focus:border-primary-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
            <Select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              options={[
                { value: 'all', label: 'All types' },
                ...Object.entries(notificationTypeLabels).map(([value, label]) => ({ value, label })),
              ]}
              className="h-9 w-auto text-xs"
            />
            <SortControl
              options={sort.options}
              value={sort.key}
              onChange={sort.setKey}
              direction={sort.direction}
              onDirectionChange={sort.setDirection}
            />
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[11px] font-medium text-muted">Unread only</span>
              <input
                type="checkbox"
                checked={unreadOnly}
                onChange={(event) => setUnreadOnly(event.target.checked)}
                className="h-3.5 w-3.5 accent-primary-600"
              />
            </div>
          </div>

          <div className="flex max-h-72 flex-col overflow-y-auto">
            {visible.length === 0 ? (
              <p className="px-4 py-10 text-center text-xs text-muted">Nothing here{tab === 'reminders' ? ' — snooze any notification to get a reminder' : ''}.</p>
            ) : (
              visible.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'group border-b border-line px-4 py-3 transition-colors hover:bg-surface/60',
                    !item.read && 'bg-primary-50/40',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        item.read ? 'bg-transparent' : 'bg-primary-500',
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={cn('truncate text-sm', item.read ? 'font-medium text-ink' : 'font-semibold text-ink')}>
                          {item.title}
                        </p>
                        <Badge tone={typeTone[item.type]}>{notificationTypeLabels[item.type]}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.body}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                        <span>{item.time}</span>
                        {tab === 'reminders' && item.reminderAt ? (
                          <span className="font-medium text-primary-600">
                            snoozed until {new Date(item.reminderAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {tab === 'all' ? (
                        <select
                          title="Remind me later"
                          value=""
                          onChange={(event) => {
                            if (event.target.value) snooze(item.id, Number(event.target.value))
                          }}
                          className="h-7 rounded-lg border border-line bg-white px-1.5 text-[11px] text-muted outline-none transition-colors hover:border-primary-300"
                        >
                          <option value="" disabled>⏰ Remind</option>
                          {SNOOZE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      ) : item.reminderAt ? (
                        <button
                          onClick={() => cancelReminder(item.id)}
                          title="Cancel reminder"
                          className="h-7 rounded-lg border border-line bg-white px-2 text-[11px] font-medium text-ink transition-colors hover:border-red-300 hover:text-red-600"
                        >
                          Cancel
                        </button>
                      ) : null}
                      <button
                        onClick={() => remove(item.id)}
                        title="Dismiss"
                        className="h-7 rounded-lg border border-line bg-white px-2 text-[11px] text-muted transition-colors hover:border-red-300 hover:text-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line bg-surface/50 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Toggle
                checked={soundEnabled}
                onChange={setSoundEnabled}
                label="Notification sound"
              />
              <span className="text-[11px] font-medium text-muted">Sound {soundEnabled ? 'on' : 'off'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Toggle
                checked={autoFeed}
                onChange={setAutoFeed}
                label="Demo feed"
              />
              <span className="text-[11px] font-medium text-muted">Auto {autoFeed ? 'on' : 'off'}</span>
            </div>
            <button
              onClick={() => setTab('all')}
              className="text-[11px] font-medium text-primary-600 hover:underline"
            >
              {visible.length} shown
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}