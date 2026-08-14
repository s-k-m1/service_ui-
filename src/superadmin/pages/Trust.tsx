import { useEffect, useState } from 'react'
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
import { Tabs } from '@/common/components/ui/Tabs'
import { complaints, reviews } from '@/superadmin/data/ops'
import { complaintStatusTone, humanize, priorityTone } from '@/common/utils/status'
import { useScope } from '@/common/context/ScopeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import type { Complaint, ComplaintStatus, Review, TableColumn } from '@/common/types'

export function Trust() {
  const { country } = useScope()
  const [tab, setTab] = useState('complaints')
  const [escalations, setEscalations] = useLocalStorage<Record<string, string>>('sewa-direct:review-escalations', {})
  const [escalateOpen, setEscalateOpen] = useState(false)
  const [rows, setRows] = useState<Complaint[]>(() => (country ? complaints.filter((c) => c.country === country) : complaints))
  const [reviewRows, setReviewRows] = useState<Review[]>(() => (country ? reviews.filter((r) => r.country === country) : reviews))

  useEffect(() => {
    setRows(country ? complaints.filter((c) => c.country === country) : complaints)
    setReviewRows(country ? reviews.filter((r) => r.country === country) : reviews)
  }, [country])

  return (
    <div>
      <PageHeader
        title="Trust & Safety"
        description="Ratings (Quality, Professionalism, Timeliness, Communication, Value), complaints and dispute resolution."
        actions={<Button onClick={() => setEscalateOpen(true)}>Escalate review</Button>}
      />

      <Card>
        <Tabs
          className="px-4 pt-2"
          items={[
            { key: 'complaints', label: 'Complaints', count: rows.length },
            { key: 'reviews', label: 'Provider Reviews', count: reviewRows.length },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab === 'complaints' ? (
          <ComplaintsTable rows={rows} onRowsChange={setRows} />
        ) : (
          <ReviewsTable rows={reviewRows} onRowsChange={setReviewRows} escalations={escalations} />
        )}
      </Card>

      <EscalateReviewModal
        open={escalateOpen}
        reviews={reviewRows}
        onClose={() => setEscalateOpen(false)}
        onEscalate={(id, reason) => {
          setEscalations((prev) => ({ ...prev, [id]: reason }))
          setEscalateOpen(false)
        }}
      />
    </div>
  )
}

function EscalateReviewModal({
  open,
  reviews,
  onClose,
  onEscalate,
}: {
  open: boolean
  reviews: Review[]
  onClose: () => void
  onEscalate: (id: string, reason: string) => void
}) {
  const [id, setId] = useState(reviews[0]?.id ?? '')
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (open && reviews.length > 0 && !reviews.some((review) => review.id === id)) {
      setId(reviews[0].id)
    }
  }, [open, reviews, id])

  const valid = id !== '' && reason.trim() !== ''

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Escalate review"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!valid}
            onClick={() => {
              if (valid) onEscalate(id, reason.trim())
            }}
          >
            Escalate
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Flags the review for senior trust review. Escalated reviews show a badge in the reviews tab.
        </p>
        <Select
          label="Review"
          value={id}
          onChange={(event) => setId(event.target.value)}
          options={reviews.map((review) => ({
            value: review.id,
            label: `${review.provider} — ${review.service} (${review.date})`,
          }))}
        />
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Escalation reason</label>
          <textarea
            value={reason}
            rows={3}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. Suspected collusion between customer and provider…"
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
          />
        </div>
      </div>
    </Modal>
  )
}

function ComplaintsTable({ rows, onRowsChange }: { rows: Complaint[]; onRowsChange: (rows: Complaint[]) => void }) {
  const [editing, setEditing] = useState<Complaint | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const sort = useSort<Complaint>(
    [
      { value: 'ref', label: 'Reference', compare: (a, b) => a.ref.localeCompare(b.ref) },
      { value: 'raised', label: 'Raised', compare: (a, b) => a.raised.localeCompare(b.raised) },
      { value: 'priority', label: 'Priority', compare: (a, b) => a.priority.localeCompare(b.priority) },
      { value: 'status', label: 'Status', compare: (a, b) => a.status.localeCompare(b.status) },
    ],
    'raised',
    'desc',
  )

  const visible = sortRows(
    rows.filter((row) => statusFilter === 'all' || row.status === statusFilter)
      .filter((row) => priorityFilter === 'all' || row.priority === priorityFilter),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => onRowsChange(rows.filter((row) => row.id !== id))
  const handleSave = (id: string, patch: Partial<Complaint>) =>
    onRowsChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<Complaint>[] = [
    { key: 'ref', header: 'Reference', render: (row) => <span className="font-medium text-ink">{row.ref}</span> },
    { key: 'customer', header: 'Customer' },
    { key: 'provider', header: 'Provider' },
    { key: 'type', header: 'Complaint', render: (row) => <Badge tone="neutral">{humanize(row.type)}</Badge> },
    { key: 'priority', header: 'Priority', render: (row) => <Badge tone={priorityTone[row.priority]}>{row.priority}</Badge> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={complaintStatusTone[row.status]}>{humanize(row.status)}</Badge> },
    { key: 'raised', header: 'Raised' },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete complaint" />
      ),
    },
  ]

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3">
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'open', label: 'Open' },
            { value: 'internal', label: 'Internal' },
            { value: 'escalated', label: 'Escalated' },
            { value: 'admin', label: 'Admin' },
            { value: 'arbitration', label: 'Arbitration' },
            { value: 'resolved', label: 'Resolved' },
          ]}
          className="w-auto"
        />
        <Select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All priorities' },
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' },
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
        <span className="ml-auto text-xs text-muted">{visible.length} of {rows.length} complaints</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <EditComplaintModal
        complaint={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </>
  )
}

function EditComplaintModal({
  complaint,
  onClose,
  onSave,
}: {
  complaint: Complaint | null
  onClose: () => void
  onSave: (patch: Partial<Complaint>) => void
}) {
  const [status, setStatus] = useState<ComplaintStatus>(complaint?.status ?? 'open')
  const [priority, setPriority] = useState<Complaint['priority']>(complaint?.priority ?? 'medium')

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status)
      setPriority(complaint.priority)
    }
  }, [complaint])

  return (
    <Modal
      open={complaint !== null}
      onClose={onClose}
      title={`Edit complaint ${complaint?.ref ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status, priority })}>Save changes</Button>
        </>
      }
    >
      {complaint ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {complaint.customer} vs {complaint.provider} · {humanize(complaint.type)} · raised {complaint.raised}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as ComplaintStatus)}
              options={(['open', 'internal', 'escalated', 'admin', 'arbitration', 'resolved'] as ComplaintStatus[]).map((s) => ({ value: s, label: humanize(s) }))}
            />
            <Select
              label="Priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as Complaint['priority'])}
              options={(['low', 'medium', 'high', 'urgent'] as Complaint['priority'][]).map((p) => ({ value: p, label: p }))}
            />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

const dimensionLabels: { key: keyof Omit<Review, 'id' | 'customer' | 'provider' | 'service' | 'comment' | 'date' | 'country'>; label: string }[] = [
  { key: 'quality', label: 'Quality' },
  { key: 'professionalism', label: 'Professionalism' },
  { key: 'timeliness', label: 'Timeliness' },
  { key: 'communication', label: 'Communication' },
  { key: 'value', label: 'Value' },
]

function ReviewsTable({
  rows,
  onRowsChange,
  escalations,
}: {
  rows: Review[]
  onRowsChange: (rows: Review[]) => void
  escalations: Record<string, string>
}) {
  const [editing, setEditing] = useState<Review | null>(null)
  const [scoreFilter, setScoreFilter] = useState('all')
  const sort = useSort<Review>(
    [
      { value: 'date', label: 'Date', compare: (a, b) => a.date.localeCompare(b.date) },
      { value: 'customer', label: 'Customer', compare: (a, b) => a.customer.localeCompare(b.customer) },
      { value: 'provider', label: 'Provider', compare: (a, b) => a.provider.localeCompare(b.provider) },
      { value: 'quality', label: 'Quality', compare: (a, b) => a.quality - b.quality },
    ],
    'date',
    'desc',
  )

  const average = (row: Review) => (row.quality + row.professionalism + row.timeliness + row.communication + row.value) / 5

  const visible = sortRows(
    rows.filter((row) => scoreFilter === 'all'
      ? true
      : scoreFilter === '4' ? average(row) >= 4
      : scoreFilter === '3' ? average(row) >= 3 && average(row) < 4
      : average(row) < 3),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => onRowsChange(rows.filter((row) => row.id !== id))
  const handleSave = (id: string, patch: Partial<Review>) =>
    onRowsChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<Review>[] = [
    {
      key: 'escalated',
      header: '',
      render: (row) =>
        escalations[row.id] ? (
          <Badge tone="danger" title={escalations[row.id]}>Escalated</Badge>
        ) : null,
    },
    { key: 'customer', header: 'Customer' },
    { key: 'provider', header: 'Provider', render: (row) => <span className="font-medium text-ink">{row.provider}</span> },
    { key: 'service', header: 'Service' },
    {
      key: 'dimensions',
      header: 'Scores',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {dimensionLabels.map((dimension) => (
            <Badge key={dimension.key} tone={row[dimension.key] >= 4 ? 'success' : row[dimension.key] >= 3 ? 'warning' : 'danger'}>
              {dimension.label[0]}{row[dimension.key]}★
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'comment',
      header: 'Comment',
      render: (row) => <span className="max-w-[220px] truncate text-muted">{row.comment}</span>,
    },
    { key: 'date', header: 'Date' },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete review" />
      ),
    },
  ]

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3">
        <Select
          value={scoreFilter}
          onChange={(event) => setScoreFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All ratings' },
            { value: '4', label: '4★ and above' },
            { value: '3', label: '3–3.9★' },
            { value: '2', label: 'Below 3★' },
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
        <span className="ml-auto text-xs text-muted">{visible.length} of {rows.length} reviews</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <EditReviewModal
        review={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </>
  )
}

function EditReviewModal({
  review,
  onClose,
  onSave,
}: {
  review: Review | null
  onClose: () => void
  onSave: (patch: Partial<Review>) => void
}) {
  const [comment, setComment] = useState(review?.comment ?? '')
  const [quality, setQuality] = useState(String(review?.quality ?? 5))

  useEffect(() => {
    if (review) {
      setComment(review.comment)
      setQuality(String(review.quality))
    }
  }, [review])

  return (
    <Modal
      open={review !== null}
      onClose={onClose}
      title={`Edit review — ${review?.provider ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ comment, quality: Math.min(5, Math.max(1, Number(quality) || 1)) })}>Save changes</Button>
        </>
      }
    >
      {review ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {review.customer} · {review.service} · {review.date}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Quality score (1–5)" type="number" min={1} max={5} value={quality} onChange={(event) => setQuality(event.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Comment</label>
            <textarea
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              rows={3}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}