import { useEffect, useState } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card } from '@/common/components/ui/Card'
import { StatCard } from '@/common/components/ui/StatCard'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Modal } from '@/common/components/ui/Modal'
import { ProgressBar } from '@/common/components/ui/ProgressBar'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { Select } from '@/common/components/ui/Select'
import { plans } from '@/superadmin/data/finance'
import { membersOf, managedTiers, packageAdmins } from '@/superadmin/data/packages'
import { scaleModel } from '@/superadmin/data/scale'
import { compactNumber, formatCurrency } from '@/common/utils/format'
import type { Metric, TableColumn } from '@/common/types'

interface PackageRow {
  tier: string
  color: string
  price: string
  commission: number
  members: number
  revenue: number
  admins: number
  filled: number
  capacity: number
  utilization: number
  popular: boolean
  free: boolean
}

export function Packages() {
  const [view, setView] = useState<'cards' | 'list'>('list')
  const [patches, setPatches] = useState<Record<string, { price?: string; commission?: number }>>({})
  const [hidden, setHidden] = useState<string[]>([])
  const [editing, setEditing] = useState<PackageRow | null>(null)
  const [tierFilter, setTierFilter] = useState('all')
  const sort = useSort<PackageRow>(
    [
      { value: 'tier', label: 'Tier', compare: (a, b) => a.tier.localeCompare(b.tier) },
      { value: 'members', label: 'Members', compare: (a, b) => a.members - b.members },
      { value: 'revenue', label: 'Revenue', compare: (a, b) => a.revenue - b.revenue },
      { value: 'commission', label: 'Commission', compare: (a, b) => a.commission - b.commission },
      { value: 'utilization', label: 'Utilization', compare: (a, b) => a.utilization - b.utilization },
    ],
    'members',
    'desc',
  )

  const totals = managedTiers.reduce(
    (acc, tier) => {
      const members = membersOf(tier)
      const active = members.filter((m) => m.status === 'active')
      acc.members += active.length
      acc.revenue += active.reduce((sum, m) => sum + m.amount, 0)
      return acc
    },
    { members: 0, revenue: 0 },
  )

  const metrics: Metric[] = [
    { key: 'rev', label: 'Package Revenue (Annual)', value: totals.revenue, delta: 12.4, trend: 'up', format: 'currency' },
    { key: 'mem', label: 'Active Subscribed Members', value: totals.members, delta: 8.1, trend: 'up', format: 'number', compact: true },
    { key: 'adm', label: 'Package Admins', value: packageAdmins.filter((a) => a.status === 'active').length, delta: 5.0, trend: 'up', format: 'number' },
    { key: 'tiers', label: 'Subscription Tiers', value: managedTiers.length - hidden.length, delta: 0, trend: 'up', format: 'number' },
  ]

  const rows: PackageRow[] = managedTiers
    .filter((tier) => !hidden.includes(tier))
    .map((tier) => {
      const plan = plans.find((p) => p.name === tier)!
      const members = membersOf(tier)
      const active = members.filter((m) => m.status === 'active')
      const revenue = active.reduce((sum, m) => sum + m.amount, 0)
      const admins = packageAdmins.filter((a) => a.package === tier && a.status === 'active').length
      const scale = scaleModel.subscriptions.byPlan[tier as keyof typeof scaleModel.subscriptions.byPlan]
      const utilization = scale ? Math.round((scale.filled / scale.capacity) * 100) : 0
      const patch = patches[tier]
      return {
        tier,
        color: plan.color,
        price: patch?.price ?? (plan.priceMonthly === 0 ? 'Free' : `$${plan.priceMonthly}/mo`),
        commission: patch?.commission ?? plan.commissionRate,
        members: active.length,
        revenue,
        admins,
        filled: scale?.filled ?? 0,
        capacity: scale?.capacity ?? 0,
        utilization,
        popular: Boolean(plan.popular),
        free: plan.priceMonthly === 0,
      }
    })
    .filter((row) => tierFilter === 'all' || (tierFilter === 'paid' ? !row.free : row.free))

  const visible = sortRows(rows, sort.options, sort.key, sort.direction)

  const columns: TableColumn<PackageRow>[] = [
    {
      key: 'tier',
      header: 'Package',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: row.color }}
          >
            {row.tier[0]}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-medium text-ink">{row.tier}</p>
              {row.popular ? <Badge tone="info">Most popular</Badge> : null}
            </div>
            <p className="text-xs text-muted">
              {row.price} · {row.commission}% commission
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'members',
      header: 'Members',
      align: 'center',
      render: (row) => <span className="font-medium text-ink">{row.members}</span>,
    },
    { key: 'admins', header: 'Admins', align: 'center' },
    { key: 'revenue', header: 'Revenue', align: 'right', render: (row) => formatCurrency(row.revenue) },
    {
      key: 'slots',
      header: 'Slot Capacity',
      render: (row) => (
        <div className="flex min-w-[160px] items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full"
              style={{
                width: `${row.utilization}%`,
                backgroundColor: row.filled >= row.capacity ? '#f43f5e' : '#55606a',
              }}
            />
          </div>
          <span className={`shrink-0 text-xs font-semibold ${row.filled >= row.capacity ? 'text-red-600' : 'text-ink'}`}>
            {compactNumber(row.filled)} / {compactNumber(row.capacity)}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) =>
        row.free ? <Badge tone="neutral">Free · growth engine</Badge> : row.filled >= row.capacity ? <Badge tone="danger">Full</Badge> : <Badge tone="success">Live</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <RowActions
            onEdit={() => setEditing(row)}
            onDelete={() => setHidden((prev) => [...prev, row.tier])}
            confirmText="Retire package"
          />
          <Link
            to={href(`/packages/${row.tier.toLowerCase()}`)}
            className="inline-flex h-8 items-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
          >
            Open dashboard →
          </Link>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Packages & Tiers"
        description={`Each paid package runs at a capacity of ${compactNumber(scaleModel.subscriptions.capacityPerTier)} slots — the Free tier is the growth engine with ${compactNumber(scaleModel.providers.byPlan.Free)} providers.`}
        actions={<Badge tone="info">{compactNumber(scaleModel.subscriptions.byPlan.Free.filled)} on Free · 10,000 paid slots</Badge>}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-muted">{managedTiers.length} tiers · {compactNumber(scaleModel.subscriptions.capacityPerTier * 5)} paid slots total</span>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={tierFilter}
            onChange={(event) => setTierFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All tiers' },
              { value: 'paid', label: 'Paid tiers' },
              { value: 'free', label: 'Free tier' },
            ]}
            className="h-9 w-auto text-xs"
          />
          <SortControl
            options={sort.options}
            value={sort.key}
            onChange={sort.setKey}
            direction={sort.direction}
            onDirectionChange={sort.setDirection}
          />
          <div className="flex gap-1 rounded-lg border border-line bg-white p-1">
            <button
              onClick={() => setView('cards')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                view === 'cards' ? 'bg-primary-600 text-white' : 'text-muted hover:text-ink'
              }`}
            >
              ▦ Cards
            </button>
            <button
              onClick={() => setView('list')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                view === 'list' ? 'bg-primary-600 text-white' : 'text-muted hover:text-ink'
              }`}
            >
              ☰ List
            </button>
          </div>
        </div>
      </div>

      {view === 'cards' ? (
        <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((row) => (
            <Link key={row.tier} to={href(`/packages/${row.tier.toLowerCase()}`)} className="group block">
              <div
                className={`relative rounded-2xl border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  row.popular ? 'border-primary-500 ring-1 ring-primary-500' : 'border-line'
                }`}
              >
                {row.popular ? (
                  <span className="absolute right-4 top-4">
                    <Badge tone="info">Most popular</Badge>
                  </span>
                ) : null}

                <div className="flex items-center gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-base font-bold text-white"
                    style={{ backgroundColor: row.color }}
                  >
                    {row.tier[0]}
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{row.tier}</h3>
                    <p className="text-xs text-muted">
                      {row.price} · {row.commission}% commission
                    </p>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <PackageStat label="Members" value={String(row.members)} />
                  <PackageStat label="Revenue" value={formatCurrency(row.revenue)} />
                  <PackageStat label="Admins" value={String(row.admins)} />
                </dl>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-muted">Slot capacity</span>
                    <span className={`font-semibold ${row.filled >= row.capacity ? 'text-red-600' : 'text-ink'}`}>
                      {compactNumber(row.filled)} / {compactNumber(row.capacity)} · {row.utilization}%
                    </span>
                  </div>
                  <ProgressBar
                    value={row.filled}
                    max={row.capacity}
                    color={row.filled >= row.capacity ? '#f43f5e' : '#55606a'}
                  />
                </div>

                <p className="mt-4 flex items-center justify-between text-sm font-medium text-primary-600">
                  Open package dashboard
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </p>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <Card className="mt-4">
          <Table columns={columns} rows={visible} rowKey={(row) => row.tier} />
        </Card>
      )}

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-xs leading-relaxed text-muted">
        At scale, package slots act like license seats: 2,000 per paid tier with waitlist overflow, auto-provisioning of
        package admins per tier, and capacity alerts to Mr. SKM when a tier reaches 95%.
      </div>

      <EditPackageModal
        packageRow={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) setPatches((prev) => ({ ...prev, [editing.tier]: { ...prev[editing.tier], ...patch } }))
          setEditing(null)
        }}
      />
    </div>
  )
}

function EditPackageModal({
  packageRow,
  onClose,
  onSave,
}: {
  packageRow: PackageRow | null
  onClose: () => void
  onSave: (patch: { price?: string; commission?: number }) => void
}) {
  const [price, setPrice] = useState(packageRow?.price ?? '')
  const [commission, setCommission] = useState(String(packageRow?.commission ?? 0))

  useEffect(() => {
    if (packageRow) {
      setPrice(packageRow.price)
      setCommission(String(packageRow.commission))
    }
  }, [packageRow])

  return (
    <Modal
      open={packageRow !== null}
      onClose={onClose}
      title={`Edit package — ${packageRow?.tier ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ price, commission: Number(commission) || 0 })}>Save changes</Button>
        </>
      }
    >
      {packageRow ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {packageRow.members} members · {formatCurrency(packageRow.revenue)} revenue · {compactNumber(packageRow.filled)} / {compactNumber(packageRow.capacity)} slots filled
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Price" value={price} onChange={(event) => setPrice(event.target.value)} />
            <Input label="Commission %" type="number" value={commission} onChange={(event) => setCommission(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function PackageStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface px-2 py-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}