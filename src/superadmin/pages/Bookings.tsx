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
import { bookings } from '@/superadmin/data/bookings'
import { useScope } from '@/common/context/ScopeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { filterByCountry } from '@/common/utils/scope'
import { bookingStatusTone, humanize } from '@/common/utils/status'
import { formatCurrency } from '@/common/utils/format'
import type { Booking, BookingStatus, BookingType, TableColumn } from '@/common/types'

const lifecycleStatuses: BookingStatus[] = [
  'requested', 'matching', 'accepted', 'on_way', 'arrived', 'started', 'completed', 'confirmed', 'paid', 'reviewed', 'cancelled',
]

const typeTone: Record<BookingType, 'neutral' | 'info' | 'warning' | 'danger' | 'success'> = {
  instant: 'success',
  scheduled: 'info',
  recurring: 'info',
  emergency: 'danger',
  quote: 'warning',
}

export function Bookings() {
  const { country } = useScope()
  const [extras, setExtras] = useLocalStorage<Booking[]>('sewa-direct:bookings-extras', [])
  const [rows, setRows] = useState<Booking[]>(() =>
    filterByCountry(bookings, country).concat(extras.filter((b) => !country || b.country === country)),
  )

  useEffect(() => {
    setRows(filterByCountry(bookings, country).concat(extras.filter((b) => !country || b.country === country)))
  }, [country, extras])
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Booking | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const sort = useSort<Booking>(
    [
      { value: 'id', label: 'Booking', compare: (a, b) => a.id.localeCompare(b.id) },
      { value: 'customer', label: 'Customer', compare: (a, b) => a.customer.localeCompare(b.customer) },
      { value: 'scheduledAt', label: 'Scheduled', compare: (a, b) => a.scheduledAt.localeCompare(b.scheduledAt) },
      { value: 'amount', label: 'Amount', compare: (a, b) => a.amount - b.amount },
      { value: 'status', label: 'Status', compare: (a, b) => a.status.localeCompare(b.status) },
    ],
    'scheduledAt',
    'desc',
  )

  const filtered = useMemo(() => {
    const base = rows.filter((booking) => {
      const matchesQuery =
        query === '' ||
        booking.id.toLowerCase().includes(query.toLowerCase()) ||
        booking.customer.toLowerCase().includes(query.toLowerCase()) ||
        booking.provider.toLowerCase().includes(query.toLowerCase())
      const matchesStatus = status === 'all' || booking.status === status
      const matchesType = type === 'all' || booking.type === type
      return matchesQuery && matchesStatus && matchesType
    })
    return sortRows(base, sort.options, sort.key, sort.direction)
  }, [query, status, type, rows, sort.key, sort.direction])

  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))

  const handleSave = (id: string, patch: Partial<Booking>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<Booking>[] = [
    { key: 'id', header: 'Booking', render: (row) => <span className="font-medium text-ink">{row.id}</span> },
    { key: 'customer', header: 'Customer' },
    { key: 'provider', header: 'Provider', render: (row) => row.provider || <span className="text-muted">Matching…</span> },
    { key: 'service', header: 'Service', render: (row) => (
        <div>
          <p className="text-ink">{row.service}</p>
          <p className="text-xs text-muted">{row.category}</p>
        </div>
      ) },
    { key: 'city', header: 'Location', render: (row) => `${row.city}, ${row.country}` },
    { key: 'type', header: 'Type', render: (row) => <Badge tone={typeTone[row.type]}>{humanize(row.type)}</Badge> },
    { key: 'scheduledAt', header: 'Scheduled' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={bookingStatusTone[row.status]}>{humanize(row.status)}</Badge>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (row.amount > 0 ? formatCurrency(row.amount) : '—'),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions
          onEdit={() => setEditing(row)}
          onDelete={() => handleDelete(row.id)}
          confirmText="Delete booking"
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Full lifecycle: Requested → Matching → Accepted → On Way → Started → Completed → Paid → Reviewed."
        actions={
          <>
            {country ? <Badge tone="info">Isolated: {country}</Badge> : <Badge tone="neutral">Global scope</Badge>}
            <Button onClick={() => setCreating(true)}>New booking</Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search booking ID, customer, provider..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            ...lifecycleStatuses.map((s) => ({ value: s, label: humanize(s) })),
          ]}
        />
        <Select
          value={type}
          onChange={(event) => setType(event.target.value)}
          options={[
            { value: 'all', label: 'All types' },
            { value: 'instant', label: 'Instant' },
            { value: 'scheduled', label: 'Scheduled' },
            { value: 'recurring', label: 'Recurring' },
            { value: 'emergency', label: 'Emergency' },
            { value: 'quote', label: 'Quote-based' },
          ]}
        />
        <span className="ml-auto text-sm text-muted">{filtered.length} of {rows.length} bookings</span>
        <SortControl
          options={sort.options}
          value={sort.key}
          onChange={sort.setKey}
          direction={sort.direction}
          onDirectionChange={sort.setDirection}
        />
      </div>

      <Card>
        <Table columns={columns} rows={filtered} rowKey={(row) => row.id} />
      </Card>

      <EditBookingModal
        booking={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />

      <NewBookingModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={(booking) => {
          setExtras((prev) => [booking, ...prev])
          setRows((prev) => [booking, ...prev])
          setCreating(false)
        }}
      />
    </div>
  )
}

function NewBookingModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (booking: Booking) => void
}) {
  const { country } = useScope()
  const [customer, setCustomer] = useState('')
  const [service, setService] = useState('')
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<BookingType>('instant')
  const [status] = useState<BookingStatus>('requested')
  const today = new Date().toISOString().slice(0, 10)

  const valid = customer.trim() !== '' && service.trim() !== '' && city.trim() !== '' && Number(amount) > 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New booking"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!valid}
            onClick={() =>
              onCreate({
                id: `NB-${Date.now()}`,
                customer: customer.trim(),
                provider: '',
                service: service.trim(),
                category: category.trim() || 'General',
                city: city.trim(),
                country: country ?? 'Nepal',
                type,
                status,
                amount: Number(amount),
                scheduledAt: today,
                createdAt: today,
              })
            }
          >
            Create booking
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Creates a booking in {country ?? 'global'} scope with status {humanize(status)}. New bookings appear at the top of the queue.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Customer" value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="e.g. Ramesh Thapa" />
          <Input label="Service" value={service} onChange={(event) => setService(event.target.value)} placeholder="e.g. Plumbing repair" />
          <Input label="Category" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="e.g. Home services" />
          <Input label="City" value={city} onChange={(event) => setCity(event.target.value)} placeholder="e.g. Kathmandu" />
          <Input label="Amount" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="e.g. 1500" />
          <Select
            label="Booking type"
            value={type}
            onChange={(event) => setType(event.target.value as BookingType)}
            options={[
              { value: 'instant', label: 'Instant' },
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'recurring', label: 'Recurring' },
              { value: 'emergency', label: 'Emergency' },
              { value: 'quote', label: 'Quote-based' },
            ]}
          />
        </div>
      </div>
    </Modal>
  )
}

function EditBookingModal({
  booking,
  onClose,
  onSave,
}: {
  booking: Booking | null
  onClose: () => void
  onSave: (patch: Partial<Booking>) => void
}) {
  const [status, setStatus] = useState<BookingStatus>(booking?.status ?? 'requested')
  const [type, setType] = useState<BookingType>(booking?.type ?? 'instant')
  const [amount, setAmount] = useState(String(booking?.amount ?? 0))

  useEffect(() => {
    setStatus(booking?.status ?? 'requested')
    setType(booking?.type ?? 'instant')
    setAmount(String(booking?.amount ?? 0))
  }, [booking])

  return (
    <Modal
      open={booking !== null}
      onClose={onClose}
      title={`Edit booking ${booking?.id ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status, type, amount: Number(amount) || 0 })}>Save changes</Button>
        </>
      }
    >
      {booking ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {booking.id} · {booking.customer} → {booking.provider || 'Matching…'} · {booking.service} · {booking.city}, {booking.country}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as BookingStatus)}
              options={lifecycleStatuses.map((s) => ({ value: s, label: humanize(s) }))}
            />
            <Select
              label="Booking type"
              value={type}
              onChange={(event) => setType(event.target.value as BookingType)}
              options={[
                { value: 'instant', label: 'Instant' },
                { value: 'scheduled', label: 'Scheduled' },
                { value: 'recurring', label: 'Recurring' },
                { value: 'emergency', label: 'Emergency' },
                { value: 'quote', label: 'Quote-based' },
              ]}
            />
            <Input label="Amount" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}