import { useMemo, useState } from 'react'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Table } from '@/common/components/ui/Table'
import { InvoiceModal } from '@/common/components/billing/Invoice'
import { loadAccount } from '@/common/utils/kyc'
import { activeCouponsOf, completedCountOf, loadCustomerBookings } from '@/common/utils/billing'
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

export function MyBookings() {
  const account = loadAccount()
  const currentUser = account?.name ?? 'Priya Sharma'
  const country = account?.country ?? 'India'
  const [rows, setRows] = useState<Booking[]>(() => loadCustomerBookings(currentUser))
  const [billFor, setBillFor] = useState<Booking | null>(null)

  const coupons = useMemo(() => activeCouponsOf(currentUser, rows), [currentUser, rows])

  const update = (id: string, patch: Partial<Booking>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const complete = (id: string) => update(id, { status: 'completed' })
  const cancel = (id: string) => update(id, { status: 'cancelled' })

  const columns: TableColumn<Booking>[] = [
    { key: 'id', header: 'Booking', render: (row) => <span className="font-medium text-ink">{row.id}</span> },
    { key: 'service', header: 'Service' },
    { key: 'provider', header: 'Provider', render: (row) => row.provider || 'Awaiting quotes' },
    { key: 'scheduledAt', header: 'Scheduled' },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={bookingTone[row.status]}>{row.status}</Badge> },
    {
      key: 'bill',
      header: 'Bill',
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => setBillFor(row)}>
          🧾 View bill
        </Button>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        row.status === 'cancelled' || row.status === 'completed' ? null : (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => complete(row.id)}>✓ Complete</Button>
            <Button variant="ghost" size="sm" onClick={() => cancel(row.id)}>Cancel</Button>
          </div>
        ),
    },
  ]

  const totals = useMemo(
    () => ({
      active: rows.filter((row) => row.status !== 'cancelled' && row.status !== 'completed').length,
      spent: rows.filter((row) => row.status !== 'cancelled').reduce((sum, row) => sum + row.amount, 0),
      completed: completedCountOf(rows),
    }),
    [rows],
  )

  return (
    <div className="px-6 py-8 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">My bookings</h1>
      <p className="mt-1 text-sm text-muted">
        Signed in as {currentUser} — {totals.active} active · {totals.completed} completed · {totals.spent.toLocaleString()} spent
      </p>
      <p className="mt-1 text-xs text-muted">
        Every completed service earns rewards — coupons unlock automatically, and each booking has a proper bill you can
        print.
      </p>

      <Card className="mt-5">
        <CardBody className="p-0">
          <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
        </CardBody>
      </Card>

      {billFor ? (
        <InvoiceModal
          booking={billFor}
          country={country}
          customer={currentUser}
          coupons={coupons}
          onApplyCoupon={() => undefined}
          onClose={() => setBillFor(null)}
        />
      ) : null}
    </div>
  )
}