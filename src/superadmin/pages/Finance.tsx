import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { StatCard } from '@/common/components/ui/StatCard'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { transactions } from '@/superadmin/data/finance'
import { humanize } from '@/common/utils/status'
import { useScope } from '@/common/context/ScopeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { formatCurrencyWith } from '@/common/utils/format'
import { PrintIcon } from '@/common/components/icons'
import type { Metric, Transaction, TxnType, TableColumn } from '@/common/types'

const txnTone: Record<TxnType, 'neutral' | 'success' | 'warning' | 'danger' | 'info'> = {
  subscription: 'info',
  booking_payment: 'success',
  commission: 'neutral',
  refund: 'danger',
  withdrawal: 'warning',
  payout: 'warning',
}

function ledgerMetrics(rows: Transaction[], symbol: string): Metric[] {
  const success = rows.filter((t) => t.status === 'success')
  const volume = success.filter((t) => t.type === 'booking_payment' || t.type === 'subscription')
    .reduce((sum, t) => sum + t.amount, 0)
  const commission = success.filter((t) => t.type === 'commission')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)
  const payouts = success.filter((t) => t.type === 'payout' || t.type === 'withdrawal')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  const refunds = success.filter((t) => t.type === 'refund')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  return [
    { key: 'volume', label: 'Payment Volume (7d)', value: volume, delta: 11.2, trend: 'up', format: 'currency', currencySymbol: symbol },
    { key: 'commission', label: 'Commissions (7d)', value: commission, delta: 9.4, trend: 'up', format: 'currency', currencySymbol: symbol },
    { key: 'payouts', label: 'Payouts (7d)', value: payouts, delta: -3.1, trend: 'down', format: 'currency', currencySymbol: symbol },
    { key: 'refunds', label: 'Refunds (7d)', value: refunds, delta: -12.0, trend: 'down', format: 'currency', currencySymbol: symbol },
  ]
}

export function Finance() {
  const { country, currency, profile } = useScope()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [rows, setRows] = useState<Transaction[]>(() => (country ? transactions.filter((txn) => txn.country === country) : transactions))

  useEffect(() => {
    setRows(country ? transactions.filter((txn) => txn.country === country) : transactions)
  }, [country])
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [lastBatch, setLastBatch] = useLocalStorage<string | null>('sewa-direct:payout-batch', null)
  const sort = useSort<Transaction>(
    [
      { value: 'date', label: 'Date', compare: (a, b) => a.date.localeCompare(b.date) },
      { value: 'ref', label: 'Reference', compare: (a, b) => a.ref.localeCompare(b.ref) },
      { value: 'type', label: 'Type', compare: (a, b) => a.type.localeCompare(b.type) },
      { value: 'amount', label: 'Amount', compare: (a, b) => Math.abs(a.amount) - Math.abs(b.amount) },
    ],
    'date',
    'desc',
  )

  const filtered = useMemo(() => {
    const base = rows.filter((txn) => {
      const matchesQuery =
        query === '' ||
        txn.ref.toLowerCase().includes(query.toLowerCase()) ||
        txn.description.toLowerCase().includes(query.toLowerCase()) ||
        txn.account.toLowerCase().includes(query.toLowerCase())
      const matchesType = type === 'all' || txn.type === type
      const matchesStatus = status === 'all' || txn.status === status
      return matchesQuery && matchesType && matchesStatus
    })
    return sortRows(base, sort.options, sort.key, sort.direction)
  }, [query, type, status, rows, sort.key, sort.direction])

  const handleSave = (id: string, patch: Partial<Transaction>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))

  const columns: TableColumn<Transaction>[] = [
    { key: 'ref', header: 'Reference', render: (row) => <span className="font-medium text-ink">{row.ref}</span> },
    { key: 'date', header: 'Date' },
    { key: 'type', header: 'Type', render: (row) => <Badge tone={txnTone[row.type]}>{humanize(row.type)}</Badge> },
    { key: 'description', header: 'Description', render: (row) => (
        <div>
          <p className="text-ink">{row.description}</p>
          <p className="text-xs text-muted">{row.account}</p>
        </div>
      ) },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status === 'success' ? 'success' : row.status === 'pending' ? 'warning' : 'danger'}>{row.status}</Badge> },
    { key: 'amount', header: 'Amount', align: 'right', render: (row) => (
        <span className={row.amount < 0 ? 'text-red-600' : 'font-medium text-ink'}>
          {row.amount < 0 ? '-' : ''}{formatCurrencyWith(Math.abs(row.amount), currency.symbol)}
        </span>
      ) },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete transaction" />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Finance & Payments"
        description={`Gateways: eSewa, Khalti (NPR) · Razorpay, Paytm, UPI (INR)${country ? ` — showing ${country} ledger only.` : ' — ledger below is the source of truth.'}`}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setReportOpen(true)}>Generate report</Button>
            <Button
              disabled={lastBatch !== null}
              onClick={() => {
                setRows((prev) => prev.map((txn) =>
                  txn.type === 'payout' || txn.type === 'withdrawal' ? { ...txn, status: 'success' } : txn,
                ))
                setLastBatch(new Date().toISOString().slice(0, 10))
              }}
            >
              {lastBatch ? `Batch run ${lastBatch}` : 'Run payout batch'}
            </Button>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ledgerMetrics(rows, currency.symbol).map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search reference, account..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <Select
          value={type}
          onChange={(event) => setType(event.target.value)}
          options={[
            { value: 'all', label: 'All transaction types' },
            { value: 'subscription', label: 'Subscription' },
            { value: 'booking_payment', label: 'Booking payment' },
            { value: 'commission', label: 'Commission' },
            { value: 'refund', label: 'Refund' },
            { value: 'withdrawal', label: 'Withdrawal' },
            { value: 'payout', label: 'Payout' },
          ]}
        />
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'success', label: 'Success' },
            { value: 'pending', label: 'Pending' },
            { value: 'failed', label: 'Failed' },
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

      <Card className="mt-4">
        <Table columns={columns} rows={filtered} rowKey={(row) => row.id} />
      </Card>

      <EditTransactionModal
        transaction={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />

      <FinanceReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        rows={rows}
        currency={currency}
        generatedBy={profile.name}
      />
    </div>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function parseDisplayDate(display: string): Date {
  const [month, day, year] = display.replace(',', '').split(' ')
  return new Date(Number(year), MONTHS.indexOf(month), Number(day))
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const daysAgo = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

function FinanceReportModal({
  open,
  onClose,
  rows,
  currency,
  generatedBy,
}: {
  open: boolean
  onClose: () => void
  rows: Transaction[]
  currency: { code: string; symbol: string; name: string }
  generatedBy: string
}) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('weekly')
  const [party, setParty] = useState('all')
  const [fromDate, setFromDate] = useState(() => dateKey(daysAgo(29)))
  const [toDate, setToDate] = useState(() => dateKey(new Date()))

  const partyOptions = useMemo(() => {
    const names = Array.from(new Set(rows.map((txn) => txn.account))).sort()
    return [
      { value: 'all', label: 'All parties' },
      { value: 'platform', label: 'Platform operations' },
      ...names.filter((name) => name !== 'Platform' && name !== 'Providers').map((name) => ({ value: name, label: name })),
    ]
  }, [rows])

  const range = useMemo(() => {
    if (period === 'custom') return { from: new Date(`${fromDate}T00:00:00`), to: new Date(`${toDate}T23:59:59`) }
    if (period === 'daily') return { from: daysAgo(0), to: daysAgo(0) }
    if (period === 'weekly') return { from: daysAgo(6), to: daysAgo(0) }
    return { from: daysAgo(29), to: daysAgo(0) }
  }, [period, fromDate, toDate])

  const reportRows = useMemo(() => {
    const fromKey = dateKey(range.from)
    const toKey = dateKey(range.to)
    return rows.filter((txn) => {
      const inRange = dateKey(parseDisplayDate(txn.date)) >= fromKey && dateKey(parseDisplayDate(txn.date)) <= toKey
      const matchesParty =
        party === 'all' ||
        (party === 'platform' ? txn.account === 'Platform' || txn.account === 'Providers' : txn.account === party)
      return inRange && matchesParty
    })
  }, [rows, range, party])

  const metrics = useMemo(() => {
    const success = reportRows.filter((txn) => txn.status === 'success')
    const inflows = success.filter((txn) => txn.amount > 0).reduce((sum, txn) => sum + txn.amount, 0)
    const outflows = success.filter((txn) => txn.amount < 0).reduce((sum, txn) => sum + Math.abs(txn.amount), 0)
    const commission = success.filter((txn) => txn.type === 'commission').reduce((sum, txn) => sum + Math.abs(txn.amount), 0)
    const refunds = success.filter((txn) => txn.type === 'refund').reduce((sum, txn) => sum + Math.abs(txn.amount), 0)
    const base: Metric[] = [
      { key: 'inflows', label: 'Inflows', value: inflows, delta: 0, trend: 'up', format: 'currency', currencySymbol: currency.symbol },
      { key: 'outflows', label: 'Outflows', value: outflows, delta: 0, trend: 'down', format: 'currency', currencySymbol: currency.symbol },
      { key: 'commission', label: 'Commission', value: commission, delta: 0, trend: 'up', format: 'currency', currencySymbol: currency.symbol },
      { key: 'refunds', label: 'Refunds', value: refunds, delta: 0, trend: 'down', format: 'currency', currencySymbol: currency.symbol },
    ]
    if (reportRows.length > 0) {
      base.push({ key: 'txns', label: 'Transactions', value: reportRows.length, delta: 0, trend: 'up', format: 'number' })
    }
    return base
  }, [reportRows, currency.symbol])

  const periodLabel = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', custom: 'Custom range' }[period]
  const partyLabel = partyOptions.find((option) => option.value === party)?.label ?? 'All parties'

  if (!open) return null

  return createPortal(
    <div
      id="print-root"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 print:block print:p-0"
    >
      <div className="absolute inset-0 bg-gray-900/50 print:hidden" onClick={onClose} />
      <div
        data-print-scroll
        className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl print:max-h-none print:overflow-visible print:rounded-none print:shadow-none"
      >
        <div className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-ink">Sewa Direct Finance Report</p>
              <p className="text-xs text-muted">
                {periodLabel} · {partyLabel} · {currency.code}
              </p>
            </div>
            <div className="text-right text-xs text-muted">
              <p>{dateKey(range.from)} → {dateKey(range.to)}</p>
              <p>Generated {new Date().toLocaleString()} by {generatedBy}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 print:grid-cols-4">
            {metrics.map((metric) => (
              <StatCard key={metric.key} metric={metric} />
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface">
                  <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Ref</th>
                  <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Date</th>
                  <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Type</th>
                  <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Account</th>
                  <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Status</th>
                  <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-muted">Amount</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-sm text-muted">
                      No transactions match this report period and party.
                    </td>
                  </tr>
                ) : (
                  reportRows.map((txn) => (
                    <tr key={txn.id} className="border-b border-line last:border-b-0">
                      <td className="px-3 py-2 font-medium text-ink">{txn.ref}</td>
                      <td className="px-3 py-2 text-muted">{txn.date}</td>
                      <td className="px-3 py-2">
                        <span className="inline-block rounded-md bg-surface px-2 py-0.5 text-xs text-ink">{humanize(txn.type)}</span>
                      </td>
                      <td className="px-3 py-2 text-ink">{txn.account}</td>
                      <td className="px-3 py-2 text-muted">{txn.status}</td>
                      <td className={`px-3 py-2 text-right ${txn.amount < 0 ? 'text-red-600' : 'font-medium text-ink'}`}>
                        {txn.amount < 0 ? '-' : ''}{formatCurrencyWith(Math.abs(txn.amount), currency.symbol)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4 print:hidden">
          <div className="flex flex-wrap items-center gap-3">
            <Select
              label="Report period"
              value={period}
              onChange={(event) => setPeriod(event.target.value as FinanceReportModalPeriod)}
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'monthly', label: 'Monthly' },
                { value: 'custom', label: 'Custom range' },
              ]}
            />
            <Select
              label="Party"
              value={party}
              onChange={(event) => setParty(event.target.value)}
              options={partyOptions}
            />
          </div>
          {period === 'custom' ? (
            <div className="flex items-end gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">From</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(event) => setFromDate(event.target.value)}
                  className="rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">To</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(event) => setToDate(event.target.value)}
                  className="rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-primary-500"
                />
              </div>
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>Close</Button>
            <Button onClick={() => window.print()}>
              <PrintIcon className="mr-1.5" />
              Print report
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

type FinanceReportModalPeriod = 'daily' | 'weekly' | 'monthly' | 'custom'

function EditTransactionModal({
  transaction,
  onClose,
  onSave,
}: {
  transaction: Transaction | null
  onClose: () => void
  onSave: (patch: Partial<Transaction>) => void
}) {
  const [type, setType] = useState<TxnType>(transaction?.type ?? 'booking_payment')
  const [status, setStatus] = useState<Transaction['status']>(transaction?.status ?? 'pending')
  const [amount, setAmount] = useState(String(transaction?.amount ?? 0))

  useEffect(() => {
    if (transaction) {
      setType(transaction.type)
      setStatus(transaction.status)
      setAmount(String(transaction.amount))
    }
  }, [transaction])

  return (
    <Modal
      open={transaction !== null}
      onClose={onClose}
      title={`Edit transaction ${transaction?.ref ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ type, status, amount: Number(amount) || 0 })}>Save changes</Button>
        </>
      }
    >
      {transaction ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {transaction.date} · {transaction.description} · {transaction.account}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Type"
              value={type}
              onChange={(event) => setType(event.target.value as TxnType)}
              options={(['subscription', 'booking_payment', 'commission', 'refund', 'withdrawal', 'payout'] as TxnType[]).map((t) => ({ value: t, label: humanize(t) }))}
            />
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as Transaction['status'])}
              options={[
                { value: 'success', label: 'Success' },
                { value: 'pending', label: 'Pending' },
                { value: 'failed', label: 'Failed' },
              ]}
            />
            <Input label="Amount" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}