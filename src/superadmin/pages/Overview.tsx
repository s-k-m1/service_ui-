import { href } from '@/superadmin/config/paths'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { StatCard } from '@/common/components/ui/StatCard'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { ProgressBar } from '@/common/components/ui/ProgressBar'
import { Avatar } from '@/common/components/ui/Avatar'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { Pagination } from '@/common/components/ui/Pagination'
import { LineChart } from '@/common/components/charts/LineChart'
import { BarChart } from '@/common/components/charts/BarChart'
import { scaleModel } from '@/superadmin/data/scale'
import { useScope } from '@/common/context/ScopeContext'
import { adminsOfCountry, countryDashboards } from '@/superadmin/data/countries'
import { deleteRegistration, registrationsOfCountry } from '@/superadmin/data/registrations'
import { auditLog } from '@/superadmin/data/ops'
import { compactNumber, indianFormat } from '@/common/utils/format'
import type { AuditEntry, Metric, TableColumn } from '@/common/types'
import type { RegistrationRequest, RegistrationRole, RegistrationStatus } from '@/common/types/registration'

const funnelColors = ['#9ca1a6', '#55606a', '#f59e0b', '#22c55e', '#10b981']
const planColors: Record<string, string> = {
  Free: '#9ca1a6',
  Bronze: '#d97706',
  Silver: '#6b7075',
  Golden: '#eab308',
  Platinum: '#55606a',
  Diamond: '#8b5cf6',
}
const queueTone = { P1: 'danger', P2: 'warning', P3: 'neutral' } as const

export function Overview() {
  const { country, profile, currency, countryCode } = useScope()
  const s = scaleModel

  if (country && countryCode) {
    return <CountryOverview country={country} code={countryCode} currencySymbol={currency.symbol} profileName={profile.name} profileImage={profile.image} profileBadge={profile.badge} />
  }

  const metrics: Metric[] = [
    { key: 'users', label: 'Registered Users', value: s.users.total, delta: s.users.growthPerMonth, trend: 'up', format: 'number', compact: true },
    { key: 'providers', label: 'Service Providers', value: s.providers.total, delta: 7.2, trend: 'up', format: 'number', compact: true },
    { key: 'admins', label: 'Platform Admins', value: s.admins.total, delta: 2.1, trend: 'up', format: 'number', compact: true },
    { key: 'bookings', label: 'Bookings Today', value: s.bookings.perDay, delta: 9.8, trend: 'up', format: 'number', compact: true },
  ]

  return (
    <div>
      <PageHeader
        title="Command Center"
        description={`Managing ${compactNumber(s.users.total)} users, ${compactNumber(s.providers.total)} providers and ${compactNumber(s.admins.total)} admins across Nepal & India.`}
        actions={
          <>
            <Badge tone="neutral">Global scope</Badge>
            <Badge tone="success">Live · {compactNumber(s.bookings.perDay)} bookings/day</Badge>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="System Capacity" subtitle="Current platform load" />
          <CardBody className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-muted">Compute / queue load</span>
                <span className="font-semibold text-ink">{s.capacity.load}%</span>
              </div>
              <ProgressBar value={s.capacity.load} color={s.capacity.load > 80 ? '#f59e0b' : '#55606a'} />
              <p className="mt-1 text-xs text-muted">Autoscaling active · p99 38–42 ms</p>
            </div>
            <div className="space-y-2.5">
              {Object.entries(s.capacity.queues).map(([key, queue]) => (
                <div key={key} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm">
                  <span className="font-medium capitalize text-ink">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-muted">{compactNumber(queue.open)} open · {queue.sla}</span>
                    <Badge tone={queueTone[queue.level]}>{queue.level}</Badge>
                  </span>
                </div>
              ))}
            </div>
            <p className="rounded-lg bg-surface p-3 text-xs leading-relaxed text-muted">
              SLA compliance {s.capacity.slaCompliance}% — queues are processed per shard by role-scoped admins.
            </p>
          </CardBody>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title="Booking Funnel — Today"
            subtitle={`${compactNumber(s.bookings.perDay)} service requests · ${s.bookings.peakConcurrent.toLocaleString()} peak concurrent`}
            action={<ButtonLink to={href('/bookings')}>Manage bookings</ButtonLink>}
          />
          <CardBody className="space-y-3">
            {s.bookings.funnel.map((stage, index) => (
              <div key={stage.stage}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{stage.stage}</span>
                  <span className="text-muted">
                    {compactNumber(stage.value)} · <span className="font-semibold text-ink">{stage.conversion}%</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(stage.value / s.bookings.funnel[0].value) * 100}%`, backgroundColor: funnelColors[index] }}
                  />
                </div>
              </div>
            ))}
            <p className="pt-1 text-xs text-muted">
              {s.bookings.funnel[0].conversion - s.bookings.funnel[4].conversion}% overall conversion — matching engine
              routes each request to the nearest verified provider in under 2 seconds.
            </p>
          </CardBody>
        </Card>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="User Distribution" subtitle={`${compactNumber(s.users.total)} users by region`} />
          <CardBody className="space-y-5">
            <RegionSplit flag="🇳🇵" name="Nepal" count={s.users.np} total={s.users.total} color="#dc143c" />
            <RegionSplit flag="🇮🇳" name="India" count={s.users.in} total={s.users.total} color="#ff9933" />
            <BarChart data={s.regionDistribution.np.map((d) => ({ ...d }))} />
            <BarChart data={s.regionDistribution.in.map((d) => ({ ...d }))} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Subscription Engine" subtitle="Provider tiers — 2,000 slots per paid package" />
          <CardBody className="space-y-3">
            {Object.entries(s.subscriptions.byPlan).map(([plan, slot]) => {
              return (
                <Link key={plan} to={href(`/packages/${plan.toLowerCase()}`)} className="block rounded-xl border border-line p-3 transition-colors hover:border-primary-300 hover:bg-surface/50">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium text-ink">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: planColors[plan] }} />
                      {plan}
                    </span>
                    <span className="text-muted">
                      <span className="font-semibold text-ink">{compactNumber(slot.filled)}</span> / {compactNumber(slot.capacity)}
                      {slot.filled >= slot.capacity ? ' · full' : ''}
                    </span>
                  </div>
                  <ProgressBar value={slot.filled} max={slot.capacity} color={slot.filled >= slot.capacity ? '#f43f5e' : planColors[plan]} />
                </Link>
              )
            })}
            <p className="pt-1 text-xs text-muted">
              Free tier onboarding {compactNumber(s.providers.byPlan.Free)} — growth is gated by KYC capacity to keep quality.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Operational Alerts" subtitle="Priority queue" />
          <CardBody className="space-y-3">
            {s.alerts.map((alert) => (
              <div key={alert.id} className="rounded-xl border border-line p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{alert.title}</span>
                  <Badge tone={queueTone[alert.level]}>{alert.level}</Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">{alert.detail}</p>
                <p className="mt-1.5 text-xs font-medium text-primary-600">{alert.action} →</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            How the platform manages {compactNumber(s.users.total)} users + {compactNumber(s.providers.total)} providers
          </h2>
          <Badge tone="info">Enterprise architecture</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {s.strategy.map((item) => (
            <div key={item.step} className="rounded-2xl border border-line bg-white p-4 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <Card className="mt-4">
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted">
            Live aggregates: <span className="font-semibold text-ink">{indianFormat(s.users.total)}</span> users ·
            <span className="font-semibold text-ink"> {indianFormat(s.providers.total)}</span> providers ·
            <span className="font-semibold text-ink"> {indianFormat(s.admins.total)}</span> admins — sharded by country, query time under 150 ms.
          </p>
          <Badge tone="success">All systems operational</Badge>
        </CardBody>
      </Card>

      <RecentActivity />
    </div>
  )
}

const ACTIVITY_PAGE_SIZE = 8

function RecentActivity() {
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<AuditEntry[]>(auditLog)
  const [editing, setEditing] = useState<AuditEntry | null>(null)
  const [resultFilter, setResultFilter] = useState('all')
  const sort = useSort<AuditEntry>(
    [
      { value: 'timestamp', label: 'Timestamp', compare: (a, b) => a.timestamp.localeCompare(b.timestamp) },
      { value: 'actor', label: 'Actor', compare: (a, b) => a.actor.localeCompare(b.actor) },
      { value: 'action', label: 'Action', compare: (a, b) => a.action.localeCompare(b.action) },
      { value: 'resource', label: 'Resource', compare: (a, b) => a.resource.localeCompare(b.resource) },
    ],
    'timestamp',
    'desc',
  )

  const filtered = sortRows(
    rows.filter((row) => resultFilter === 'all' || row.result === resultFilter),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))
  const handleSave = (id: string, patch: Partial<AuditEntry>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<AuditEntry>[] = [
    { key: 'timestamp', header: 'Timestamp', render: (row) => <span className="whitespace-nowrap text-xs text-muted">{row.timestamp}</span> },
    { key: 'actor', header: 'Actor', render: (row) => <span className="font-medium text-ink">{row.actor}</span> },
    { key: 'action', header: 'Action', render: (row) => <Badge tone="info">{row.action}</Badge> },
    { key: 'resource', header: 'Resource', render: (row) => <span className="text-ink">{row.resource}</span> },
    { key: 'scope', header: 'Scope', render: (row) => <Badge tone="neutral">{row.scope}</Badge> },
    {
      key: 'result',
      header: 'Result',
      render: (row) => <Badge tone={row.result === 'success' ? 'success' : 'danger'}>{row.result}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete event" />
      ),
    },
  ]

  const pageCount = Math.max(1, Math.ceil(filtered.length / ACTIVITY_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * ACTIVITY_PAGE_SIZE, safePage * ACTIVITY_PAGE_SIZE)

  return (
    <Card className="mt-4">
      <CardHeader
        title="Recent Platform Activity"
        subtitle="Latest actions across both countries — full trail in Audit Log"
        action={<Link to={href('/audit')} className="text-xs font-medium text-primary-600 hover:underline">View full audit log →</Link>}
      />
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-5 py-3">
        <Select
          value={resultFilter}
          onChange={(event) => setResultFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All results' },
            { value: 'success', label: 'Success' },
            { value: 'denied', label: 'Denied' },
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
        <span className="ml-auto text-xs text-muted">{filtered.length} of {rows.length} events</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <Pagination
        page={safePage}
        pageCount={pageCount}
        total={filtered.length}
        label="events"
        pageSize={ACTIVITY_PAGE_SIZE}
        onPage={setPage}
      />

      <EditActivityModal
        entry={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </Card>
  )
}

function EditActivityModal({
  entry,
  onClose,
  onSave,
}: {
  entry: AuditEntry | null
  onClose: () => void
  onSave: (patch: Partial<AuditEntry>) => void
}) {
  const [result, setResult] = useState<'success' | 'denied'>(entry?.result ?? 'success')

  useEffect(() => {
    if (entry) setResult(entry.result)
  }, [entry])

  return (
    <Modal
      open={entry !== null}
      onClose={onClose}
      title={`Edit activity — ${entry?.actor ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ result })}>Save changes</Button>
        </>
      }
    >
      {entry ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {entry.timestamp} · {entry.action} · {entry.resource} · {entry.scope}
          </p>
          <Select
            label="Result"
            value={result}
            onChange={(event) => setResult(event.target.value as 'success' | 'denied')}
            options={[
              { value: 'success', label: 'Success' },
              { value: 'denied', label: 'Denied' },
            ]}
          />
        </div>
      ) : null}
    </Modal>
  )
}

function CountryOverview({
  country,
  code,
  currencySymbol,
  profileName,
  profileImage,
  profileBadge,
}: {
  country: 'Nepal' | 'India'
  code: 'np' | 'in'
  currencySymbol: string
  profileName: string
  profileImage: string
  profileBadge: string
}) {
  const dashboard = countryDashboards[code]
  const flag = code === 'np' ? '🇳🇵' : '🇮🇳'
  const s = scaleModel
  const pendingRegistrations = registrationsOfCountry(code).filter((r) => r.status === 'pending').length

  const metrics: Metric[] = [
    { key: 'revenue', label: 'Gross Revenue', value: dashboard.metrics[0].value, delta: dashboard.metrics[0].delta, trend: dashboard.metrics[0].trend, format: 'currency', currencySymbol },
    { key: 'bookings', label: 'Bookings (Month)', value: dashboard.metrics[1].value, delta: dashboard.metrics[1].delta, trend: dashboard.metrics[1].trend, format: 'number' },
    { key: 'providers', label: 'Service Providers', value: dashboard.metrics[2].value, delta: dashboard.metrics[2].delta, trend: dashboard.metrics[2].trend, format: 'number' },
    { key: 'subscribers', label: 'Subscribers', value: dashboard.metrics[3].value, delta: dashboard.metrics[3].delta, trend: dashboard.metrics[3].trend, format: 'number' },
  ]

  const users = code === 'np' ? s.users.np : s.users.in
  const admins = adminsOfCountry(country).length

  return (
    <div>
      <PageHeader
        title={`${flag} ${country} Console`}
        description={`Fully isolated tenant — ${country}-only users, providers, services, finance and admins.`}
        actions={
          <>
            <Badge tone="success">Isolated · {country} only</Badge>
            <Link
              to={href(`/countries/${code}`)}
              className="inline-flex h-8 items-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
            >
              Open {country} dashboard →
            </Link>
          </>
        }
      />

      <div className="mt-2 flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <Avatar name={profileName} src={profileImage} size="lg" className="ring-4 ring-surface" />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-ink">
            {profileName} <span className="text-sm font-normal text-muted">— {profileBadge}</span>
          </p>
          <p className="mt-0.5 text-sm text-muted">
            Managing {country} in isolation: {indianFormat(users)} users · {dashboard.metrics[2].value} providers · {admins} admins · {currencySymbol} {country === 'Nepal' ? 'NPR' : 'INR'} settlements.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={href('/register')}
            className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
          >
            + New registration
          </Link>
          {pendingRegistrations > 0 ? (
            <Link
              to={href(`/countries/${code}`)}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary-600 px-3 text-xs font-medium text-white transition-colors hover:bg-primary-700"
            >
              {pendingRegistrations} pending approval
            </Link>
          ) : null}
        </div>
      </div>

      <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title={`${country} Revenue Trend`} subtitle={`Monthly gross revenue in ${currencySymbol}`} />
          <CardBody>
            <LineChart data={dashboard.revenueTrend.map((point) => ({ ...point }))} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={`${country} Bookings by City`} subtitle="This month" />
          <CardBody>
            <BarChart data={dashboard.bookingsByCity.map((point) => ({ ...point }))} />
          </CardBody>
        </Card>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="Subscription Engine" subtitle={`${country}-scoped package members`} />
          <CardBody className="space-y-3">
            {Object.entries(s.subscriptions.byPlan).map(([plan, slot]) => {
              return (
                <Link key={plan} to={href(`/packages/${plan.toLowerCase()}`)} className="block rounded-xl border border-line p-3 transition-colors hover:border-primary-300 hover:bg-surface/50">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium text-ink">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: planColors[plan] }} />
                      {plan}
                    </span>
                    <span className="text-muted">
                      <span className="font-semibold text-ink">{compactNumber(slot.filled)}</span> / {compactNumber(slot.capacity)}
                      {slot.filled >= slot.capacity ? ' · full' : ''}
                    </span>
                  </div>
                  <ProgressBar value={slot.filled} max={slot.capacity} color={slot.filled >= slot.capacity ? '#f43f5e' : planColors[plan]} />
                </Link>
              )
            })}
            <p className="pt-1 text-xs text-muted">Slots are allocated per country shard — Nepal and India never share capacity.</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={`${country} Registrations`} subtitle="Auto-routed from the public form" />
          <CardBody className="space-y-3">
            {pendingRegistrations > 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm font-semibold text-amber-700">{pendingRegistrations} request{pendingRegistrations === 1 ? '' : 's'} awaiting approval</p>
                <p className="mt-1 text-xs text-amber-700/80">Approved by Super Admin — provisioned automatically into the requested package.</p>
              </div>
            ) : (
              <div className="rounded-xl bg-surface p-3 text-xs text-muted">No pending registration requests.</div>
            )}
            <Link to={href(`/countries/${code}`)} className="block rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-primary-600 transition-colors hover:bg-surface">
              Review {country} dashboard →
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={`${country} Operational Snapshot`} subtitle="KYC, queues, settlements" />
          <CardBody className="space-y-3">
            <div className="space-y-2.5">
              <SnapshotRow label="KYC reviews" value={code === 'np' ? '3 in queue' : '1 in queue'} tone="warning" />
              <SnapshotRow label="Settlement currency" value={`${currencySymbol} ${country === 'Nepal' ? 'NPR' : 'INR'}`} tone="info" />
              <SnapshotRow label="Gateways" value={country === 'Nepal' ? 'eSewa · Khalti' : 'Razorpay · Paytm · UPI'} tone="success" />
              <SnapshotRow label="Data residency" value={country === 'Nepal' ? 'Kathmandu DC' : 'Mumbai DC'} tone="info" />
              <SnapshotRow label="Complaints open" value={code === 'np' ? '2' : '1'} tone="neutral" />
            </div>
          </CardBody>
        </Card>
      </section>

      <RecentRegistrations code={code} />
    </div>
  )
}

const REQ_PAGE_SIZE = 6

function RecentRegistrations({ code }: { code: 'np' | 'in' }) {
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<RegistrationRequest[]>(() => registrationsOfCountry(code))
  const [editing, setEditing] = useState<RegistrationRequest | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    setRows(registrationsOfCountry(code))
  }, [code])
  const country = code === 'np' ? 'Nepal' : 'India'
  const sort = useSort<RegistrationRequest>(
    [
      { value: 'name', label: 'Requester', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'requestedAt', label: 'Requested', compare: (a, b) => a.requestedAt.localeCompare(b.requestedAt) },
      { value: 'package', label: 'Package', compare: (a, b) => a.package.localeCompare(b.package) },
      { value: 'status', label: 'Status', compare: (a, b) => a.status.localeCompare(b.status) },
    ],
    'requestedAt',
    'desc',
  )

  const filtered = sortRows(
    rows.filter((row) => statusFilter === 'all' || row.status === statusFilter),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => {
    deleteRegistration(id)
    setRows((prev) => prev.filter((row) => row.id !== id))
  }
  const handleSave = (id: string, patch: Partial<RegistrationRequest>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<RegistrationRequest>[] = [
    {
      key: 'name',
      header: 'Requester',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.name}</p>
          <p className="text-xs text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <Badge tone={row.role === 'Admin' ? 'warning' : row.role === 'Business' ? 'success' : 'info'}>{row.role}</Badge>,
    },
    {
      key: 'package',
      header: 'Package',
      render: (row) => <Badge tone="neutral">{row.package}</Badge>,
    },
    { key: 'requestedAt', header: 'Requested' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'pending' ? 'warning' : row.status === 'approved' ? 'success' : 'danger'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete request" />
      ),
    },
  ]

  const pageCount = Math.max(1, Math.ceil(filtered.length / REQ_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * REQ_PAGE_SIZE, safePage * REQ_PAGE_SIZE)

  return (
    <Card className="mt-4">
      <CardHeader
        title={`${country} Registration Requests`}
        subtitle="Auto-routed from the public form — approvals provision into the requested package"
        action={<Link to={href(`/countries/${code}`)} className="text-xs font-medium text-primary-600 hover:underline">Review {country} dashboard →</Link>}
      />
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-5 py-3">
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'pending', label: 'Pending' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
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
        <span className="ml-auto text-xs text-muted">{filtered.length} of {rows.length} requests</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <Pagination
        page={safePage}
        pageCount={pageCount}
        total={filtered.length}
        label="requests"
        pageSize={REQ_PAGE_SIZE}
        onPage={setPage}
      />

      <EditRegistrationModal
        request={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </Card>
  )
}

function EditRegistrationModal({
  request,
  onClose,
  onSave,
}: {
  request: RegistrationRequest | null
  onClose: () => void
  onSave: (patch: Partial<RegistrationRequest>) => void
}) {
  const [role, setRole] = useState<RegistrationRole>(request?.role ?? 'Provider')
  const [status, setStatus] = useState<RegistrationStatus>(request?.status ?? 'pending')

  useEffect(() => {
    if (request) {
      setRole(request.role)
      setStatus(request.status)
    }
  }, [request])

  return (
    <Modal
      open={request !== null}
      onClose={onClose}
      title={`Review registration — ${request?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ role, status })}>Save changes</Button>
        </>
      }
    >
      {request ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {request.email} · {request.phone} · {request.city}, {request.state} · package {request.package}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Role"
              value={role}
              onChange={(event) => setRole(event.target.value as RegistrationRole)}
              options={(['Provider', 'Business', 'Admin'] as RegistrationRole[]).map((r) => ({ value: r, label: r }))}
            />
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as RegistrationStatus)}
              options={(['pending', 'approved', 'rejected'] as RegistrationStatus[]).map((s) => ({ value: s, label: s }))}
            />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function SnapshotRow({ label, value, tone }: { label: string; value: string; tone: 'success' | 'warning' | 'info' | 'neutral' }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm">
      <span className="text-muted">{label}</span>
      <Badge tone={tone}>{value}</Badge>
    </div>
  )
}

function RegionSplit({ flag, name, count, total, color }: { flag: string; name: string; count: number; total: number; color: string }) {
  const share = Math.round((count / total) * 100)
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-ink">{flag} {name}</span>
        <span className="text-muted">
          <span className="font-semibold text-ink">{compactNumber(count)}</span> · {share}%
        </span>
      </div>
      <ProgressBar value={count} max={total} color={color} />
    </div>
  )
}

function ButtonLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex h-8 items-center justify-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
    >
      {children}
    </Link>
  )
}
