import { useMemo, useState } from 'react'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Select } from '@/common/components/ui/Select'
import { seedNotifications, notificationTypeLabels, type AppNotification, type NotificationType } from '@/superadmin/data/notifications'
import { cn } from '@/common/utils/cn'

const typeTone: Record<NotificationType, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  system: 'neutral',
  booking: 'info',
  finance: 'success',
  trust: 'danger',
  location: 'warning',
}

export function Notifications() {
  const [rows, setRows] = useState<AppNotification[]>(seedNotifications)
  const [type, setType] = useState('all')

  const visible = useMemo(
    () => rows.filter((item) => type === 'all' || item.type === type),
    [rows, type],
  )

  const unread = rows.filter((item) => !item.read).length

  const markRead = (id: string) =>
    setRows((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)))

  const markAllRead = () => setRows((prev) => prev.map((item) => ({ ...item, read: true })))

  return (
    <div className="px-6 py-8 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Notifications</h1>
          <p className="mt-1 text-sm text-muted">{unread} unread updates</p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={type}
            onChange={(event) => setType(event.target.value)}
            options={[
              { value: 'all', label: 'All types' },
              ...Object.entries(notificationTypeLabels).map(([value, label]) => ({ value, label })),
            ]}
          />
          <Button variant="ghost" size="sm" onClick={markAllRead}>Mark all read</Button>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        {visible.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white py-10 text-center text-sm text-muted">No notifications yet.</p>
        ) : (
          visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => markRead(item.id)}
              className={cn(
                'flex w-full items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left transition-colors hover:border-primary-300',
                !item.read && 'border-primary-200 bg-primary-50/40',
              )}
            >
              <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', item.read ? 'bg-line' : 'bg-primary-500')} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <Badge tone={typeTone[item.type]}>{notificationTypeLabels[item.type]}</Badge>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.body}</p>
              </div>
              <span className="shrink-0 text-[11px] text-muted">{item.time}</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}