import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { tickets } from '@/superadmin/data/ops'
import { humanize, priorityTone, ticketStatusTone } from '@/common/utils/status'
import { useScope } from '@/common/context/ScopeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import type { TableColumn, Ticket, TicketStatus } from '@/common/types'

export function Tickets() {
  const { country } = useScope()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [extras, setExtras] = useLocalStorage<Ticket[]>('sewa-direct:tickets-extras', [])
  const [creating, setCreating] = useState(false)
  const [rows, setRows] = useState<Ticket[]>(() =>
    tickets.filter((ticket) => !country || ticket.country === country).concat(
      extras.filter((ticket) => !country || ticket.country === country),
    ),
  )

  useEffect(() => {
    setRows(
      tickets.filter((ticket) => !country || ticket.country === country).concat(
        extras.filter((ticket) => !country || ticket.country === country),
      ),
    )
  }, [country, extras])
  const [editing, setEditing] = useState<Ticket | null>(null)
  const sort = useSort<Ticket>(
    [
      { value: 'id', label: 'Ticket', compare: (a, b) => a.id.localeCompare(b.id) },
      { value: 'requester', label: 'Requester', compare: (a, b) => a.requester.localeCompare(b.requester) },
      { value: 'priority', label: 'Priority', compare: (a, b) => a.priority.localeCompare(b.priority) },
      { value: 'updated', label: 'Updated', compare: (a, b) => a.updated.localeCompare(b.updated) },
    ],
    'updated',
    'desc',
  )

  const filtered = useMemo(() => sortRows(rows.filter((ticket) => {
    const matchesQuery =
      query === '' ||
      ticket.subject.toLowerCase().includes(query.toLowerCase()) ||
      ticket.requester.toLowerCase().includes(query.toLowerCase()) ||
      ticket.id.toLowerCase().includes(query.toLowerCase())
    const matchesStatus = status === 'all' || ticket.status === status
    const matchesPriority = priority === 'all' || ticket.priority === priority
    return matchesQuery && matchesStatus && matchesPriority
  }), sort.options, sort.key, sort.direction), [query, status, priority, rows, sort.key, sort.direction])

  const handleSave = (id: string, patch: Partial<Ticket>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))

  const columns: TableColumn<Ticket>[] = [
    { key: 'id', header: 'Ticket', render: (row) => <span className="font-medium text-ink">{row.id}</span> },
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => (
        <div>
          <p className="max-w-[260px] truncate text-ink">{row.subject}</p>
          <p className="text-xs text-muted">{row.category}</p>
        </div>
      ),
    },
    { key: 'requester', header: 'Requester' },
    { key: 'priority', header: 'Priority', render: (row) => <Badge tone={priorityTone[row.priority]}>{row.priority}</Badge> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={ticketStatusTone[row.status]}>{humanize(row.status)}</Badge> },
    { key: 'assignee', header: 'Assignee', render: (row) => <span className={row.assignee === 'Unassigned' ? 'text-muted' : 'text-ink'}>{row.assignee}</span> },
    { key: 'updated', header: 'Updated' },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete ticket" />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Support Tickets"
        description="Customer and provider support queue."        actions={<Button onClick={() => setCreating(true)}>New ticket</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search tickets..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'open', label: 'Open' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'waiting', label: 'Waiting' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
        <Select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          options={[
            { value: 'all', label: 'All priorities' },
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' },
          ]}
        />
        <SortControl
          options={sort.options}
          value={sort.key}
          onChange={sort.setKey}
          direction={sort.direction}
          onDirectionChange={sort.setDirection}
        />
        <span className="ml-auto text-sm text-muted">{filtered.length} of {rows.length} tickets</span>
      </div>

      <Card>
        <Table columns={columns} rows={filtered} rowKey={(row) => row.id} />
      </Card>

      <EditTicketModal
        ticket={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />

      <NewTicketModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={(ticket) => {
          setExtras((prev) => [ticket, ...prev])
          setRows((prev) => [ticket, ...prev])
          setCreating(false)
        }}
      />
    </div>
  )
}

function NewTicketModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (ticket: Ticket) => void
}) {
  const { country } = useScope()
  const [subject, setSubject] = useState('')
  const [requester, setRequester] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState<Ticket['priority']>('medium')
  const today = new Date().toISOString().slice(0, 10)

  const valid = subject.trim() !== '' && requester.trim() !== ''

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New support ticket"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!valid}
            onClick={() =>
              onCreate({
                id: `TK-${Date.now()}`,
                subject: subject.trim(),
                requester: requester.trim(),
                category: category.trim() || 'General',
                status: 'open',
                priority,
                assignee: 'Unassigned',
                updated: today,
                country: country ?? undefined,
              })
            }
          >
            Create ticket
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Opens a ticket as {priority} priority in {country ?? 'global'} scope with status Open.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. Delay passed to pickup window" />
          <Input label="Requester" value={requester} onChange={(event) => setRequester(event.target.value)} placeholder="e.g. Rahima Khatun" />
          <Input label="Category" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="e.g. Payment" />
          <Select
            label="Priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as Ticket['priority'])}
            options={(['low', 'medium', 'high', 'urgent'] as Ticket['priority'][]).map((p) => ({ value: p, label: p }))}
          />
        </div>
      </div>
    </Modal>
  )
}

function EditTicketModal({
  ticket,
  onClose,
  onSave,
}: {
  ticket: Ticket | null
  onClose: () => void
  onSave: (patch: Partial<Ticket>) => void
}) {
  const [status, setStatus] = useState<TicketStatus>(ticket?.status ?? 'open')
  const [priority, setPriority] = useState<Ticket['priority']>(ticket?.priority ?? 'medium')
  const [assignee, setAssignee] = useState(ticket?.assignee ?? '')

  useEffect(() => {
    if (ticket) {
      setStatus(ticket.status)
      setPriority(ticket.priority)
      setAssignee(ticket.assignee)
    }
  }, [ticket])

  return (
    <Modal
      open={ticket !== null}
      onClose={onClose}
      title={`Edit ticket ${ticket?.id ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status, priority, assignee })}>Save changes</Button>
        </>
      }
    >
      {ticket ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {ticket.requester} · {ticket.category} · updated {ticket.updated}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as TicketStatus)}
              options={(['open', 'in_progress', 'waiting', 'resolved', 'closed'] as TicketStatus[]).map((s) => ({ value: s, label: humanize(s) }))}
            />
            <Select
              label="Priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as Ticket['priority'])}
              options={(['low', 'medium', 'high', 'urgent'] as Ticket['priority'][]).map((p) => ({ value: p, label: p }))}
            />
            <Input label="Assignee" value={assignee} onChange={(event) => setAssignee(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}