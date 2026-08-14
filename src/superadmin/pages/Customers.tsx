import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Avatar } from '@/common/components/ui/Avatar'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { ProgressBar } from '@/common/components/ui/ProgressBar'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { customers } from '@/superadmin/data/people'
import { scaleModel } from '@/superadmin/data/scale'
import { useScope } from '@/common/context/ScopeContext'
import { filterByCountry } from '@/common/utils/scope'
import { compactNumber, formatCurrency } from '@/common/utils/format'
import type { Customer, CustomerSegment, TableColumn } from '@/common/types'

const segmentTone: Record<CustomerSegment, 'info' | 'success' | 'warning' | 'neutral'> = {
  New: 'info',
  Active: 'success',
  'High-Value': 'warning',
  Inactive: 'neutral',
}

const segmentColors: Record<CustomerSegment, string> = {
  New: '#55606a',
  Active: '#22c55e',
  'High-Value': '#f59e0b',
  Inactive: '#9ca1a6',
}

export function Customers() {
  const { country } = useScope()
  const scopedCustomers = filterByCountry(customers, country)
  const [query, setQuery] = useState('')
  const [segment, setSegment] = useState('all')
  const [status, setStatus] = useState('all')
  const [deleted, setDeleted] = useLocalStorage<string[]>('sewa-direct:customers-deleted', [])
  const [patches, setPatches] = useLocalStorage<Record<string, Partial<Customer>>>('sewa-direct:customers-edits', {})
  const [editing, setEditing] = useState<Customer | null>(null)
  const total = scaleModel.users.total
  const sort = useSort<Customer>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'bookings', label: 'Bookings', compare: (a, b) => a.bookings - b.bookings },
      { value: 'spent', label: 'Total Spent', compare: (a, b) => a.spent - b.spent },
      { value: 'city', label: 'City', compare: (a, b) => a.city.localeCompare(b.city) },
    ],
    'name',
  )

  const matches = useMemo(() => {
    if (query.trim() === '') return []
    const q = query.toLowerCase()
    return sortRows(
      scopedCustomers
        .filter((customer) => !deleted.includes(customer.id))
        .filter((customer) => customer.name.toLowerCase().includes(q) || customer.email.toLowerCase().includes(q))
        .filter((customer) => segment === 'all' || customer.segment === segment)
        .filter((customer) => status === 'all' || customer.status === status)
        .slice(0, 5)
        .map((customer) => ({ ...customer, ...patches[customer.id] })),
      sort.options,
      sort.key,
      sort.direction,
    )
  }, [query, segment, status, scopedCustomers, deleted, patches, sort.key, sort.direction])

  return (
    <div>
      <PageHeader
        title="Customer Intelligence"
        description={`${compactNumber(total)} registered users. No full listings — segmented aggregates and search-first lookups only.`}
        actions={
          <>
            {country ? <Badge tone="info">Isolated: {country}</Badge> : <Badge tone="neutral">Global scope</Badge>}
            <Badge tone="info">Demand · {compactNumber(scaleModel.users.demandPerDay)} requests/day</Badge>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AggregateStat label="Total users" value={compactNumber(total)} sub="vs last month" delta="+4.6%" />
        <AggregateStat label="Active users" value={compactNumber(scaleModel.users.segments.Active)} sub="55.9% of base" delta="+5.1%" />
        <AggregateStat label="High-value" value={compactNumber(scaleModel.users.segments['High-Value'])} sub="8.4% of base" delta="+2.8%" />
        <AggregateStat label="New this month" value={compactNumber(scaleModel.users.segments.New)} sub="onboarded via referral" delta="+12.3%" />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Segment Distribution" subtitle="1.02 Cr users segmented for campaigns" />
          <CardBody className="space-y-4">
            {Object.entries(scaleModel.users.segments).map(([segment, count]) => (
              <div key={segment}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: segmentColors[segment as CustomerSegment] }} />
                    {segment}
                  </span>
                  <span className="text-muted">
                    <span className="font-semibold text-ink">{compactNumber(count)}</span> · {Math.round((count / total) * 100)}%
                  </span>
                </div>
                <ProgressBar value={count} max={total} color={segmentColors[segment as CustomerSegment]} />
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Country Base" subtitle={`${compactNumber(total)} total across both markets`} />
          <CardBody className="space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-ink">🇳🇵 Nepal</span>
                <span className="text-muted">
                  <span className="font-semibold text-ink">{compactNumber(scaleModel.users.np)}</span> · {Math.round((scaleModel.users.np / total) * 100)}%
                </span>
              </div>
              <ProgressBar value={scaleModel.users.np} max={total} color="#dc143c" />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-ink">🇮🇳 India</span>
                <span className="text-muted">
                  <span className="font-semibold text-ink">{compactNumber(scaleModel.users.in)}</span> · {Math.round((scaleModel.users.in / total) * 100)}%
                </span>
              </div>
              <ProgressBar value={scaleModel.users.in} max={total} color="#ff9933" />
            </div>
            <div className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
              Users are sharded by country; campaigns and lookups always run inside one shard first, keeping query time under 150 ms on {compactNumber(total)} rows.
            </div>
          </CardBody>
        </Card>
      </section>

      <Card className="mt-4">
        <CardHeader
          title="User Lookup"
          subtitle="Search-first directory — type a name or email to locate a record among 1.02 Cr"
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder="Search user by name, email or phone..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="max-w-md"
            />
            <Select
              value={segment}
              onChange={(event) => setSegment(event.target.value)}
              options={[
                { value: 'all', label: 'All segments' },
                { value: 'New', label: 'New' },
                { value: 'Active', label: 'Active' },
                { value: 'High-Value', label: 'High-Value' },
                { value: 'Inactive', label: 'Inactive' },
              ]}
              className="w-auto"
            />
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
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
            {query.trim() !== '' ? (
              <span className="ml-auto text-xs text-muted">{matches.length} matches in segment</span>
            ) : null}
          </div>
          {query.trim() === '' ? (
            <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
              Directory is never listed wholesale — locate users by search, then drill into their profile.
            </p>
          ) : matches.length > 0 ? (
            <>
              <UserLookupTable
                rows={matches}
                onEdit={setEditing}
                onDelete={(id) => setDeleted((prev) => [...prev, id])}
              />
              <EditCustomerModal
                customer={editing}
                onClose={() => setEditing(null)}
                onSave={(patch) => {
                  if (editing) setPatches((prev) => ({ ...prev, [editing.id]: { ...prev[editing.id], ...patch } }))
                  setEditing(null)
                }}
              />
            </>
          ) : (
            <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
              No exact match in this segment. The full sharded index can be queried by the country team.
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function UserLookupTable({ rows, onEdit, onDelete }: { rows: Customer[]; onEdit: (customer: Customer) => void; onDelete: (id: string) => void }) {
  const columns: TableColumn<Customer>[] = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone' },
    { key: 'city', header: 'Location', render: (row) => `${row.city}, ${row.country}` },
    { key: 'segment', header: 'Segment', render: (row) => <Badge tone={segmentTone[row.segment]}>{row.segment}</Badge> },
    { key: 'bookings', header: 'Bookings', align: 'right' },
    { key: 'spent', header: 'Total Spent', align: 'right', render: (row) => formatCurrency(row.spent) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => onEdit(row)} onDelete={() => onDelete(row.id)} confirmText="Delete user" />
      ),
    },
  ]
  return <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
}

function EditCustomerModal({
  customer,
  onClose,
  onSave,
}: {
  customer: Customer | null
  onClose: () => void
  onSave: (patch: Partial<Customer>) => void
}) {
  const [segment, setSegment] = useState<CustomerSegment>(customer?.segment ?? 'Active')
  const [status, setStatus] = useState<'active' | 'inactive'>(customer?.status ?? 'active')

  useEffect(() => {
    if (customer) {
      setSegment(customer.segment)
      setStatus(customer.status)
    }
  }, [customer])

  return (
    <Modal
      open={customer !== null}
      onClose={onClose}
      title={`Edit customer — ${customer?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ segment, status })}>Save changes</Button>
        </>
      }
    >
      {customer ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {customer.email} · {customer.city}, {customer.country} · {customer.bookings} bookings · {formatCurrency(customer.spent)} spent
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Segment"
              value={segment}
              onChange={(event) => setSegment(event.target.value as CustomerSegment)}
              options={(['New', 'Active', 'High-Value', 'Inactive'] as CustomerSegment[]).map((s) => ({ value: s, label: s }))}
            />
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as 'active' | 'inactive')}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function AggregateStat({ label, value, sub, delta }: { label: string; value: string; sub: string; delta: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <div className="mt-1 flex items-center justify-between">
        <p className="text-xs text-muted">{sub}</p>
        <Badge tone="success">{delta}</Badge>
      </div>
    </div>
  )
}