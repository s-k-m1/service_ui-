import { useMemo } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { StatCard } from '@/common/components/ui/StatCard'
import { Table } from '@/common/components/ui/Table'
import { bookings } from '@/superadmin/data/bookings'
import { transactions } from '@/superadmin/data/finance'
import { tickets } from '@/superadmin/data/ops'
import { providers } from '@/superadmin/data/people'
import { useScope } from '@/common/context/ScopeContext'
import { formatCurrencyWith } from '@/common/utils/format'
import type { Booking, TableColumn } from '@/common/types'

const bookingTone: Record<Booking['status'], 'neutral' | 'success' | 'warning' | 'info' | 'danger'> = {
  paid: 'success',
  started: 'info',
  reviewed: 'neutral',
  matching: 'warning',
  requested: 'warning',
  accepted: 'info',
  confirmed: 'success',
  arrived: 'info',
  cancelled: 'danger',
  completed: 'success',
  on_way: 'info',
}

export function Overview() {
  const { country, currency } = useScope()

  const scopedBookings = useMemo(
    () => (country ? bookings.filter((booking) => booking.country === country) : bookings),
    [country],
  )
  const scopedTransactions = useMemo(
    () => (country ? transactions.filter((txn) => txn.country === country) : transactions),
    [country],
  )

  const volume = scopedTransactions
    .filter((txn) => txn.status === 'success' && txn.amount > 0)
    .reduce((sum, txn) => sum + txn.amount, 0)
  const activeBookings = scopedBookings.filter((booking) => booking.status !== 'cancelled' && booking.status !== 'completed').length
  const openTickets = tickets.filter(
    (ticket) => ticket.status === 'open' && (!country || ticket.country === country),
  ).length
  const activeProviders = providers.filter(
    (provider) => provider.status === 'active' && (!country || provider.country === country),
  ).length

  const metrics = [
    { key: 'volume', label: 'Payment volume (7d)', value: volume, delta: 11.2, trend: 'up' as const, format: 'currency' as const, currencySymbol: currency.symbol },
    { key: 'bookings', label: 'Active bookings', value: activeBookings, delta: 4.6, trend: 'up' as const, format: 'number' as const },
    { key: 'tickets', label: 'Open support tickets', value: openTickets, delta: -2.4, trend: 'down' as const, format: 'number' as const },
    { key: 'providers', label: 'Active providers', value: activeProviders, delta: 1.8, trend: 'up' as const, format: 'number' as const },
  ]

  const recent = scopedBookings.slice(0, 6)

  const columns: TableColumn<Booking>[] = [
    { key: 'id', header: 'Booking', render: (row) => <span className="font-medium text-ink">{row.id}</span> },
    { key: 'customer', header: 'Customer' },
    { key: 'service', header: 'Service' },
    { key: 'city', header: 'City' },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={bookingTone[row.status]}>{row.status}</Badge> },
    { key: 'amount', header: 'Amount', align: 'right', render: (row) => formatCurrencyWith(row.amount, currency.symbol) },
  ]

  return (
    <div>
      <PageHeader
        title="Admin Overview"
        description={country ? `Operational view for ${country} — bookings, payments and support.` : 'Operational view across all workspaces.'}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <Card className="mt-4">
        <CardBody>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">Recent bookings</p>
              <p className="text-xs text-muted">Latest activity in your workspace</p>
            </div>
            <Badge tone="info">{scopedBookings.length} total</Badge>
          </div>
          <Table columns={columns} rows={recent} rowKey={(row) => row.id} />
        </CardBody>
      </Card>
    </div>
  )
}