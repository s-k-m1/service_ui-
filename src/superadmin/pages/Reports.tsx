import { useEffect, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { LineChart } from '@/common/components/charts/LineChart'
import { BarChart } from '@/common/components/charts/BarChart'
import { DonutChart } from '@/common/components/charts/DonutChart'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { bookingsTrend, regionBookings, revenueByCategory } from '@/superadmin/data/overview'
import { countries } from '@/superadmin/data/geo'
import { bookings } from '@/superadmin/data/bookings'
import { providers } from '@/superadmin/data/people'
import { useScope } from '@/common/context/ScopeContext'
import type { Country, TableColumn } from '@/common/types'

export function Reports() {
  const { country } = useScope()
  const scopedLabel = country ?? 'All countries'
  const cancellationRate = (
    (bookings.filter((b) => b.status === 'cancelled').length / bookings.length) * 100
  ).toFixed(1)

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Platform-wide analytics with country → city drill-down."
        actions={<Badge tone="info">Cancellation rate: {cancellationRate}%</Badge>}
      />

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Bookings Trend" subtitle={`${scopedLabel}, last 12 months`} />
          <CardBody>
            <LineChart data={bookingsTrend} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Revenue by Category" subtitle="Gross revenue share" />
          <CardBody className="flex items-center justify-center">
            <DonutChart data={revenueByCategory} centerLabel="₹4.2L" />
          </CardBody>
        </Card>

        <Card className="xl:col-span-1">
          <CardHeader title="Top Regions" subtitle="Bookings this month" />
          <CardBody>
            <BarChart data={regionBookings} />
          </CardBody>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Geographic Analytics" subtitle={`Drill-down by country — ${scopedLabel}`} />
          <CountryAnalyticsTable country={country} />
        </Card>
      </section>
    </div>
  )
}

function CountryAnalyticsTable({ country }: { country: 'Nepal' | 'India' | null }) {
  const [rows, setRows] = useState<Country[]>(() => (country ? countries.filter((c) => c.name === country) : countries))

  useEffect(() => {
    setRows(country ? countries.filter((c) => c.name === country) : countries)
  }, [country])
  const [editing, setEditing] = useState<Country | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const sort = useSort<Country>(
    [
      { value: 'name', label: 'Country', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'states', label: 'States', compare: (a, b) => a.states - b.states },
      { value: 'cities', label: 'Cities', compare: (a, b) => a.cities - b.cities },
      { value: 'providers', label: 'Providers', compare: (a, b) => a.providers - b.providers },
    ],
    'name',
  )

  const visible = sortRows(
    rows.filter((row) => statusFilter === 'all' || row.status === statusFilter),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))
  const handleSave = (id: string, patch: Partial<Country>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<Country>[] = [
    { key: 'name', header: 'Country', render: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: 'states', header: 'States', align: 'right' },
    { key: 'cities', header: 'Cities', align: 'right' },
    { key: 'providers', header: 'Providers', align: 'right', render: (row) => `${row.providers} (${((row.providers / providers.length) * 100).toFixed(0)}% verified)` },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Remove from report" />
      ),
    },
  ]

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-5 py-3">
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'active', label: 'Active' },
            { value: 'disabled', label: 'Disabled' },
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
        <span className="ml-auto text-xs text-muted">{visible.length} of {rows.length} countries</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <EditCountryModal
        country={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </>
  )
}

function EditCountryModal({
  country,
  onClose,
  onSave,
}: {
  country: Country | null
  onClose: () => void
  onSave: (patch: Partial<Country>) => void
}) {
  const [status, setStatus] = useState<'active' | 'disabled'>(country?.status ?? 'active')

  useEffect(() => {
    if (country) setStatus(country.status)
  }, [country])

  return (
    <Modal
      open={country !== null}
      onClose={onClose}
      title={`Edit country — ${country?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status })}>Save changes</Button>
        </>
      }
    >
      {country ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {country.states} states · {country.cities} cities · {country.providers} providers · {country.currency}
          </p>
          <Select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value as 'active' | 'disabled')}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'disabled', label: 'Disabled' },
            ]}
          />
        </div>
      ) : null}
    </Modal>
  )
}