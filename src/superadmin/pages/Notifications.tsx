import { useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Toggle } from '@/common/components/ui/Toggle'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { playNotificationChime } from '@/common/components/layout/NotificationCenter'
import { admins, customers, providers } from '@/superadmin/data/people'
import { useScope } from '@/common/context/ScopeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import {
  audienceLabels,
  notificationTypeLabels,
  sentNotificationStats,
  type AudienceKind,
  type NotificationType,
  type SentNotification,
} from '@/superadmin/data/notifications'
import type { TableColumn } from '@/common/types'

const typeTone: Record<NotificationType, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  system: 'neutral',
  booking: 'info',
  finance: 'success',
  trust: 'danger',
  location: 'warning',
}

const audienceTone: Record<AudienceKind, 'neutral' | 'info' | 'success' | 'warning'> = {
  public: 'success',
  all_admins: 'info',
  admins: 'warning',
  users: 'neutral',
}

const EMAIL_SUMMARY = 'System notification delivered by the Sewa Direct admin center.'

const emptyDraft = { title: '', body: '', type: 'system' as NotificationType, audience: 'public' as AudienceKind, recipients: [] as string[] }

export function Notifications() {
  const { country } = useScope()
  const [draft, setDraft] = useState(emptyDraft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [recipientQuery, setRecipientQuery] = useState('')
  const [soundEnabled, setSoundEnabled] = useLocalStorage('notifications-sound', true)
  const [sent, setSent] = useLocalStorage<SentNotification[]>('sent-notifications', [])
  const [typeFilter, setTypeFilter] = useState('all')
  const [audienceFilter, setAudienceFilter] = useState('all')
  const [draftOpen, setDraftOpen] = useState(false)

  const sort = useSort<SentNotification>(
    [
      { value: 'sentAt', label: 'Sent', compare: (a, b) => a.sentAt.localeCompare(b.sentAt) },
      { value: 'title', label: 'Title', compare: (a, b) => a.title.localeCompare(b.title) },
      { value: 'type', label: 'Type', compare: (a, b) => a.type.localeCompare(b.type) },
      { value: 'delivered', label: 'Reach', compare: (a, b) => a.delivered - b.delivered },
    ],
    'sentAt',
    'desc',
  )

  const stats = useMemo(() => sentNotificationStats(sent), [sent])

  const visible = useMemo(() => {
    const base = sent.filter((item) => typeFilter === 'all' || item.type === typeFilter)
      .filter((item) => audienceFilter === 'all' || item.audience === audienceFilter)
    return sortRows(base, sort.options, sort.key, sort.direction)
  }, [sent, typeFilter, audienceFilter, sort.key, sort.direction])

  const candidateAdmins = useMemo(() => {
    const scoped = country ? admins.filter((admin) => admin.scope === 'Global' || admin.scope === country) : admins.filter((admin) => admin.scope === 'Global')
    return scoped.map((admin) => ({ id: admin.id, name: admin.name, meta: `${admin.email} · ${admin.role}`, countryMatch: admin.scope }))
  }, [country])

  const candidateUsers = useMemo(() => {
    const users = [
      ...customers.map((customer) => ({ id: customer.id, name: customer.name, meta: `${customer.email} · ${customer.city}`, countryMatch: customer.country })),
      ...providers.map((provider) => ({ id: provider.id, name: provider.name, meta: `${provider.email} · ${provider.city}`, countryMatch: provider.country })),
    ]
    return country ? users.filter((user) => user.countryMatch === country) : users
  }, [country])

  const candidates = draft.audience === 'admins' ? candidateAdmins : candidateUsers
  const recipientMatches = useMemo(() => {
    if (recipientQuery.trim() === '') return candidates
    const q = recipientQuery.toLowerCase()
    return candidates.filter((candidate) => candidate.name.toLowerCase().includes(q) || candidate.meta.toLowerCase().includes(q))
  }, [candidates, recipientQuery])

  const toggleRecipient = (name: string) =>
    setDraft((prev) => ({
      ...prev,
      recipients: prev.recipients.includes(name)
        ? prev.recipients.filter((item) => item !== name)
        : [...prev.recipients, name],
    }))

  const audienceReach = (audience: AudienceKind, recipients: string[]) => {
    if (audience === 'public') return 1_020_000
    if (audience === 'all_admins') return 50_000
    return recipients.length
  }

  const openDraft = (existing?: SentNotification) => {
    if (existing) {
      setEditingId(existing.id)
      setDraft({ title: existing.title, body: existing.body, type: existing.type, audience: existing.audience, recipients: existing.recipients })
    } else {
      setEditingId(null)
      setDraft(emptyDraft)
    }
    setRecipientQuery('')
    setDraftOpen(true)
  }

  const send = () => {
    if (!draft.title.trim() || !draft.body.trim()) return
    if ((draft.audience === 'admins' || draft.audience === 'users') && draft.recipients.length === 0) return
    const record: SentNotification = {
      id: editingId ?? `sent-${Date.now()}`,
      title: draft.title.trim(),
      body: draft.body.trim(),
      type: draft.type,
      audience: draft.audience,
      recipients: draft.recipients,
      sentAt: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      delivered: audienceReach(draft.audience, draft.recipients),
    }
    setSent((prev) => (editingId ? prev.map((item) => (item.id === editingId ? record : item)) : [record, ...prev]))
    if (soundEnabled) playNotificationChime()
    setDraftOpen(false)
  }

  const columns: TableColumn<SentNotification>[] = [
    { key: 'sentAt', header: 'Sent', render: (row) => <span className="whitespace-nowrap text-xs text-muted">{row.sentAt}</span> },
    {
      key: 'title',
      header: 'Notification',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.title}</p>
          <p className="max-w-[280px] truncate text-xs text-muted">{row.body}</p>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (row) => <Badge tone={typeTone[row.type]}>{notificationTypeLabels[row.type]}</Badge> },
    {
      key: 'audience',
      header: 'Audience',
      render: (row) => (
        <div>
          <Badge tone={audienceTone[row.audience]}>{audienceLabels[row.audience]}</Badge>
          {row.recipients.length > 0 ? (
            <p className="mt-1 max-w-[200px] truncate text-[11px] text-muted">{row.recipients.slice(0, 3).join(', ')}{row.recipients.length > 3 ? ` +${row.recipients.length - 3}` : ''}</p>
          ) : null}
        </div>
      ),
    },
    { key: 'delivered', header: 'Reach', align: 'right', render: (row) => <span className="font-medium text-ink">{row.delivered.toLocaleString()}</span> },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions
          onEdit={() => openDraft(row)}
          onDelete={() => setSent((prev) => prev.filter((item) => item.id !== row.id))}
          confirmText="Delete notification"
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Notification Center"
        description="Compose and broadcast notifications — publicly, to all admins, or to selected admins and users."
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Toggle checked={soundEnabled} onChange={setSoundEnabled} label="Notification sound" />
              <span className="text-xs font-medium text-muted">Chime {soundEnabled ? 'on' : 'off'}</span>
            </div>
            <Button onClick={() => openDraft()}>+ New notification</Button>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <NotificationStat label="Notifications sent" value={String(sent.length)} note="This workspace" />
        <NotificationStat label="Total reach" value={stats.totalRecipients.toLocaleString()} note="Across all campaigns" />
        <NotificationStat label="Public broadcasts" value={stats.byAudience.public.toLocaleString()} note="All users & admins hit" />
        <NotificationStat label="Targeted sends" value={(stats.byAudience.admins + stats.byAudience.users).toLocaleString()} note="Selected admins & users" />
      </section>

      <Card className="mt-4">
        <CardHeader
          title="Sent Broadcast History"
          subtitle="Every notification is audited — who saw it and when it was sent"
          action={<Badge tone="neutral">{visible.length} of {sent.length} campaigns</Badge>}
        />
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-5 py-3">
          <Select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All types' },
              ...Object.entries(notificationTypeLabels).map(([value, label]) => ({ value, label })),
            ]}
            className="w-auto"
          />
          <Select
            value={audienceFilter}
            onChange={(event) => setAudienceFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All audiences' },
              { value: 'public', label: 'Public' },
              { value: 'all_admins', label: 'All admins' },
              { value: 'admins', label: 'Specific admins' },
              { value: 'users', label: 'Specific users' },
            ]}
            className="w-auto"
          />
          <SortControl
            options={sort.options}
            value={sort.key}
            onChange={sort.setKey}
            direction={sort.direction}
            onDirectionChange={sort.setDirection}
          />
          <span className="ml-auto text-xs text-muted">{visible.reduce((sum, item) => sum + item.delivered, 0).toLocaleString()} recipients in view</span>
        </div>
        {sent.length > 0 ? (
          <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
        ) : (
          <CardBody>
            <p className="py-10 text-center text-sm text-muted">
              No broadcasts yet — hit “+ New notification” to compose your first one.
            </p>
          </CardBody>
        )}
      </Card>

      <Modal
        open={draftOpen}
        onClose={() => setDraftOpen(false)}
        title={editingId ? 'Edit & resend notification' : 'New notification'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraftOpen(false)}>Cancel</Button>
            <Button
              onClick={send}
              disabled={!draft.title.trim() || !draft.body.trim() || ((draft.audience === 'admins' || draft.audience === 'users') && draft.recipients.length === 0)}
            >
              {editingId ? 'Resend' : 'Send now'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="grow">
              <Input
                label="Title"
                placeholder="e.g. Platform maintenance window tonight"
                value={draft.title}
                maxLength={80}
                onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
              />
            </div>
            <Select
              label="Type"
              value={draft.type}
              onChange={(event) => setDraft((prev) => ({ ...prev, type: event.target.value as NotificationType }))}
              options={Object.entries(notificationTypeLabels).map(([value, label]) => ({ value, label }))}
              className="w-44"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Message</label>
            <textarea
              value={draft.body}
              maxLength={400}
              rows={3}
              onChange={(event) => setDraft((prev) => ({ ...prev, body: event.target.value }))}
              placeholder="Write the notification body that users and admins will see…"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <Select
            label="Audience"
            value={draft.audience}
            onChange={(event) => setDraft((prev) => ({ ...prev, audience: event.target.value as AudienceKind }))}
            options={(Object.keys(audienceLabels) as AudienceKind[]).map((key) => ({ value: key, label: audienceLabels[key] }))}
          />

          {draft.audience === 'admins' || draft.audience === 'users' ? (
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">
                {draft.audience === 'admins' ? 'Choose admins' : 'Choose users (customers & providers)'}
              </p>
              <Input
                placeholder={`Search ${draft.audience === 'admins' ? 'admins' : 'users'} by name or email…`}
                value={recipientQuery}
                onChange={(event) => setRecipientQuery(event.target.value)}
              />
              <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-line">
                {recipientMatches.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted">No {draft.audience} match this search.</p>
                ) : (
                  recipientMatches.map((candidate) => {
                    const checked = draft.recipients.includes(candidate.name)
                    return (
                      <label key={candidate.id} className="flex cursor-pointer items-center gap-3 border-b border-line px-3 py-2 last:border-b-0 hover:bg-surface/60">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRecipient(candidate.name)}
                          className="h-3.5 w-3.5 accent-primary-600"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{candidate.name}</p>
                          <p className="truncate text-xs text-muted">{candidate.meta}</p>
                        </div>
                        {checked ? <Badge tone="success">Selected</Badge> : null}
                      </label>
                    )
                  })
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted">{draft.recipients.length} selected · {audienceReach(draft.audience, draft.recipients)} recipients will receive it</p>
            </div>
          ) : (
            <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
              {draft.audience === 'public'
                ? `Sends to every user, provider and admin — reach ${audienceReach('public', []).toLocaleString()}. Use for outages, maintenance or platform news.`
                : `Sends to all ${audienceReach('all_admins', []).toLocaleString()} admins across the role hierarchy. Staff announcements only.`}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-primary-300 bg-primary-50 px-3 py-2.5">
            <span className="text-xs text-primary-800">
              {EMAIL_SUMMARY} Type: {notificationTypeLabels[draft.type]}, audience: {audienceLabels[draft.audience]}.
            </span>
            {soundEnabled ? <Badge tone="info">Chime plays on receipt</Badge> : null}
          </div>
        </div>
      </Modal>
    </div>
  )
}

function NotificationStat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  )
}