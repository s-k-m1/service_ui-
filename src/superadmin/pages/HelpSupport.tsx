import { useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { faqs, helpArticles, supportChannels, supportMessages, type HelpArticle, type SupportChannel, type SupportMessage, type SupportPriority, type SupportStatus } from '@/superadmin/data/support'
import { humanize } from '@/common/utils/status'
import type { TableColumn } from '@/common/types'

const channelTone: Record<SupportChannel, 'neutral' | 'info' | 'success' | 'warning'> = {
  email: 'info',
  chat: 'success',
  phone: 'warning',
  in_app: 'neutral',
}

const statusTone: Record<SupportStatus, 'neutral' | 'success' | 'warning' | 'info'> = {
  open: 'warning',
  replied: 'info',
  resolved: 'success',
}

const priorityTone: Record<SupportPriority, 'neutral' | 'info' | 'warning' | 'danger'> = {
  low: 'neutral',
  normal: 'info',
  high: 'warning',
  urgent: 'danger',
}

export function HelpSupport() {
  const [query, setQuery] = useState('')
  const [channel, setChannel] = useState('all')
  const [status, setStatus] = useState('all')
  const [rows, setRows] = useState<SupportMessage[]>(supportMessages)
  const [editing, setEditing] = useState<SupportMessage | null>(null)
  const [composeOpen, setComposeOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0].q)
  const [article, setArticle] = useState<HelpArticle | null>(null)

  const sort = useSort<SupportMessage>(
    [
      { value: 'date', label: 'Date', compare: (a, b) => a.date.localeCompare(b.date) },
      { value: 'from', label: 'From', compare: (a, b) => a.from.localeCompare(b.from) },
      { value: 'priority', label: 'Priority', compare: (a, b) => a.priority.localeCompare(b.priority) },
      { value: 'status', label: 'Status', compare: (a, b) => a.status.localeCompare(b.status) },
    ],
    'date',
    'desc',
  )

  const filtered = useMemo(() => {
    const base = rows.filter((message) => {
      const matchesQuery =
        query === '' ||
        message.from.toLowerCase().includes(query.toLowerCase()) ||
        message.subject.toLowerCase().includes(query.toLowerCase()) ||
        message.body.toLowerCase().includes(query.toLowerCase())
      const matchesChannel = channel === 'all' || message.channel === channel
      const matchesStatus = status === 'all' || message.status === status
      return matchesQuery && matchesChannel && matchesStatus
    })
    return sortRows(base, sort.options, sort.key, sort.direction)
  }, [query, channel, status, rows, sort.key, sort.direction])

  const openCount = rows.filter((message) => message.status === 'open').length
  const urgentCount = rows.filter((message) => message.priority === 'urgent').length

  const handleSave = (id: string, patch: Partial<SupportMessage>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))

  const columns: TableColumn<SupportMessage>[] = [
    {
      key: 'from',
      header: 'From',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.from}</p>
          <p className="text-xs text-muted">{row.email}</p>
        </div>
      ),
    },
    { key: 'channel', header: 'Channel', render: (row) => <Badge tone={channelTone[row.channel]}>{humanize(row.channel)}</Badge> },
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => (
        <div>
          <p className="text-ink">{row.subject}</p>
          <p className="text-xs text-muted">{row.body.slice(0, 64)}…</p>
        </div>
      ),
    },
    { key: 'priority', header: 'Priority', render: (row) => <Badge tone={priorityTone[row.priority]}>{humanize(row.priority)}</Badge> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={statusTone[row.status]}>{humanize(row.status)}</Badge> },
    { key: 'date', header: 'Date' },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete message" />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Help & Support"
        description="Support inbox, FAQs and help content — every message from customers and providers in one place."
        actions={
          <div className="flex items-center gap-2">
            <Badge tone="danger">{urgentCount} urgent</Badge>
            <Badge tone="warning">{openCount} open</Badge>
            <Button onClick={() => setComposeOpen(true)}>Compose reply</Button>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {supportChannels.map((channelItem) => (
          <Card key={channelItem.id}>
            <CardBody className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{channelItem.label}</p>
              <p className="text-sm font-semibold text-ink">{channelItem.value}</p>
              <p className="text-xs text-muted">{channelItem.description}</p>
            </CardBody>
          </Card>
        ))}
      </section>

      <Card className="mt-4">
        <CardHeader title="Support inbox" subtitle="Search, filter and resolve customer & provider messages." />
        <div className="flex flex-wrap items-center gap-3 px-4 pb-4">
          <Input
            placeholder="Search name, subject, message…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="max-w-xs"
          />
          <Select
            value={channel}
            onChange={(event) => setChannel(event.target.value)}
            options={[
              { value: 'all', label: 'All channels' },
              { value: 'email', label: 'Email' },
              { value: 'chat', label: 'Live chat' },
              { value: 'phone', label: 'Phone' },
              { value: 'in_app', label: 'In-app' },
            ]}
          />
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'open', label: 'Open' },
              { value: 'replied', label: 'Replied' },
              { value: 'resolved', label: 'Resolved' },
            ]}
          />
          <SortControl
            options={sort.options}
            value={sort.key}
            onChange={sort.setKey}
            direction={sort.direction}
            onDirectionChange={sort.setDirection}
          />
        </div>
        <Table columns={columns} rows={filtered} rowKey={(row) => row.id} />
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Frequently asked questions" subtitle="Answers to the most common questions." />
          <CardBody className="space-y-2">
            {faqs.map((faq) => {
              const expanded = openFaq === faq.q
              return (
                <div key={faq.q} className="overflow-hidden rounded-xl border border-line">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(expanded ? null : faq.q)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <span className="text-sm font-medium text-ink">{faq.q}</span>
                    <span className="shrink-0">
                      <Badge tone="neutral">{faq.category}</Badge>
                      <span className={expanded ? 'ml-2 inline-block rotate-180 text-muted transition-transform' : 'ml-2 inline-block text-muted transition-transform'}>▾</span>
                    </span>
                  </button>
                  {expanded ? <p className="border-t border-line px-4 py-3 text-sm leading-relaxed text-muted">{faq.a}</p> : null}
                </div>
              )
            })}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Help centre articles" subtitle="Guides written by the Sewa Direct team." />
          <CardBody>
            <div className="space-y-2">
              {helpArticles.map((article) => (
                <div key={article.id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{article.title}</p>
                    <p className="text-xs text-muted">{article.category} · {article.reads.toLocaleString()} reads · updated {article.updated}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setArticle(article)}>Open</Button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <ReplyModal
        message={editing}
        composeOpen={composeOpen}
        onClose={() => {
          setEditing(null)
          setComposeOpen(false)
        }}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
          setComposeOpen(false)
        }}
      />

      <Modal
        open={article !== null}
        onClose={() => setArticle(null)}
        title={article?.title ?? ''}
        footer={<Button onClick={() => setArticle(null)}>Close</Button>}
      >
        {article ? (
          <div className="space-y-3 text-sm leading-relaxed text-muted">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="info">{article.category}</Badge>
              <Badge tone="neutral">{article.reads.toLocaleString()} reads</Badge>
              <Badge tone="neutral">Updated {article.updated}</Badge>
            </div>
            <p>
              This article is part of the Sewa Direct help centre ({article.id}). The full body is hosted on the public
              help site and synced monthly into this console.
            </p>
            <p>
              In production this opens the live article in a new tab so support agents can share the canonical guide
              without leaving their workflow.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

function ReplyModal({
  message,
  composeOpen,
  onClose,
  onSave,
}: {
  message: SupportMessage | null
  composeOpen: boolean
  onClose: () => void
  onSave: (patch: Partial<SupportMessage>) => void
}) {
  const [status, setStatus] = useState<SupportStatus>(message?.status ?? 'open')
  const [reply, setReply] = useState(message?.reply ?? '')

  const editingExisting = message !== null

  return (
    <Modal
      open={editingExisting || composeOpen}
      onClose={onClose}
      title={editingExisting ? `Reply to ${message.from}` : 'Compose support reply'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status, reply })}>Send reply</Button>
        </>
      }
    >
      <div className="space-y-4">
        {message ? (
          <div className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            <p className="mb-1 font-medium text-ink">{message.subject}</p>
            <p>{message.body}</p>
          </div>
        ) : (
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            Draft a new outbound message to any customer or provider. Replies can be sent by email or through in-app notifications.
          </p>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value as SupportStatus)}
            options={[
              { value: 'open', label: 'Open' },
              { value: 'replied', label: 'Replied' },
              { value: 'resolved', label: 'Resolved' },
            ]}
          />
          <Input label="To" value={message?.email ?? ''} disabled placeholder="support@sewadirect.app" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Reply message</label>
          <textarea
            value={reply}
            rows={4}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Write your response…"
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
          />
        </div>
      </div>
    </Modal>
  )
}