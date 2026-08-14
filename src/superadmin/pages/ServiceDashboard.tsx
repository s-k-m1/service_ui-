import { useEffect, useMemo, useState } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link, useParams } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Avatar } from '@/common/components/ui/Avatar'
import { Table } from '@/common/components/ui/Table'
import { Pagination } from '@/common/components/ui/Pagination'
import { Tabs } from '@/common/components/ui/Tabs'
import { Modal } from '@/common/components/ui/Modal'
import { StatCard } from '@/common/components/ui/StatCard'
import { EmptyState } from '@/common/components/ui/EmptyState'
import { LineChart } from '@/common/components/charts/LineChart'
import { BarChart } from '@/common/components/charts/BarChart'
import { useScope } from '@/common/context/ScopeContext'
import { countryDashboards } from '@/superadmin/data/countries'
import {
  bookingsOfService,
  customersOfService,
  providersOfService,
  saveService,
  serviceBookingsByCity,
  serviceBySlug,
  serviceCategories,
  serviceFinanceRows,
  serviceFinanceSummary,
  serviceRevenueTrend,
} from '@/superadmin/data/services'
import { bookingStatusTone, humanize, kycStatusTone } from '@/common/utils/status'
import { formatCurrency, formatCurrencyWith } from '@/common/utils/format'
import type { Booking, Customer, Metric, Provider, ServiceItem, TableColumn } from '@/common/types'
import type { ServiceFinanceRow, ServiceTxnType } from '@/common/types/services'

const planTone = {
  Free: 'neutral',
  Bronze: 'warning',
  Silver: 'neutral',
  Golden: 'warning',
  Platinum: 'info',
  Diamond: 'success',
} as const

const pricingTone = {
  fixed: 'success',
  hourly: 'info',
  daily: 'info',
  per_unit: 'warning',
  quote: 'warning',
  emergency: 'danger',
} as const

const txnTone: Record<ServiceTxnType, 'neutral' | 'success' | 'warning' | 'danger' | 'info'> = {
  booking_payment: 'success',
  commission: 'info',
  payout: 'warning',
  refund: 'danger',
  subscription: 'neutral',
}

export function ServiceDashboard() {
  const { slug, code } = useParams()
  const scope = useScope()
  const [tab, setTab] = useState('overview')
  const [selected, setSelected] = useState<Provider | null>(null)
  const [editing, setEditing] = useState(false)

  const service = useMemo(() => (slug ? serviceBySlug(slug) : undefined), [slug])
  const country = code ? countryDashboards[code.toLowerCase()] : undefined
  const scopeCountry = country ? country.name : scope.country ?? undefined
  const symbol = country?.symbol ?? '₹'

  const providers = useMemo(
    () => (service ? providersOfService(service, scopeCountry) : []),
    [service, scopeCountry],
  )
  const bookings = useMemo(
    () => (service ? bookingsOfService(service, scopeCountry) : []),
    [service, scopeCountry],
  )
  const customers = useMemo(
    () => (service ? customersOfService(service, scopeCountry) : []),
    [service, scopeCountry],
  )

  if (!service) {
    return (
      <Card className="mx-auto mt-16 max-w-lg">
        <CardBody>
          <EmptyState
            title="Service not found"
            description="This service dashboard does not exist."
            action={<ButtonLink to={href('/services')}>Back to services</ButtonLink>}
          />
        </CardBody>
      </Card>
    )
  }

  const category = serviceCategories.find((cat) => cat.id === service.categoryId)
  const financeSummary = serviceFinanceSummary(service)
  const financeRows = serviceFinanceRows(service, scopeCountry)
  const metrics: Metric[] = [
    { key: 'providers', label: 'Verified Providers', value: providers.length || service.providers, delta: 6.4, trend: 'up', format: 'number' },
    { key: 'jobs', label: 'Jobs Completed', value: service.jobs, delta: 9.1, trend: 'up', format: 'number' },
    { key: 'revenue', label: 'Service Revenue', value: financeSummary.revenue, delta: 12.3, trend: 'up', format: 'currency', currencySymbol: symbol },
    { key: 'commission', label: 'Platform Commission', value: financeSummary.commission, delta: 8.7, trend: 'up', format: 'currency', currencySymbol: symbol },
  ]

  const financeMetrics: Metric[] = [
    { key: 'net', label: 'Net Payout to Providers', value: financeSummary.payout, delta: 11.5, trend: 'up', format: 'currency', currencySymbol: symbol },
    { key: 'avg', label: 'Avg. Ticket Size', value: financeSummary.avgTicket, delta: 2.4, trend: 'up', format: 'currency', currencySymbol: symbol },
    { key: 'refunds', label: 'Refunds', value: financeSummary.refunds, delta: -1.8, trend: 'down', format: 'currency', currencySymbol: symbol },
    { key: 'gmv', label: 'Bookings GMV', value: financeSummary.revenue * 1.08, delta: 13.2, trend: 'up', format: 'currency', currencySymbol: symbol },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
            style={{ backgroundColor: `${service.color}1a` }}
          >
            {category?.icon ?? '🛠️'}
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{service.name} Dashboard</h1>
            <p className="mt-0.5 max-w-xl text-sm text-muted">{service.description}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge tone="info">{category?.name ?? service.categoryId}</Badge>
              <Badge tone={service.status === 'active' ? 'success' : 'neutral'}>{service.status}</Badge>
              {scopeCountry ? <Badge tone="success">{country?.flag} {scopeCountry} scope</Badge> : null}
              <Badge tone="warning">Managed by Mr. SKM</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {country ? (
            <ButtonLink to={href(`/countries/${country.code}`)}>Back to {country.name}</ButtonLink>
          ) : (
            <ButtonLink to={href('/services')}>All services</ButtonLink>
          )}
          <Button onClick={() => setEditing(true)}>Edit service</Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <Card className="mt-4">
        <Tabs
          className="px-4 pt-2"
          items={[
            { key: 'overview', label: 'Overview' },
            { key: 'finance', label: 'Finance', count: financeRows.length },
            { key: 'providers', label: 'Providers', count: providers.length },
            { key: 'customers', label: 'Customers', count: customers.length },
            { key: 'bookings', label: 'Bookings', count: bookings.length },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab === 'overview' ? <OverviewPanel service={service} symbol={symbol} scopeCountry={scopeCountry} countryCode={code} /> : null}
        {tab === 'finance' ? (
          <FinancePanel service={service} rows={financeRows} metrics={financeMetrics} symbol={symbol} scopeCountry={scopeCountry} countryCode={code} />
        ) : null}
        {tab === 'providers' ? (
          <ProvidersTable rows={providers} onView={setSelected} />
        ) : null}
        {tab === 'customers' ? <CustomersTable rows={customers} /> : null}
        {tab === 'bookings' ? <BookingsTable rows={bookings} /> : null}
      </Card>

      <ProfileModal provider={selected} onClose={() => setSelected(null)} symbol={symbol} />

      <EditServiceSettingsModal
        open={editing}
        service={service}
        onClose={() => setEditing(false)}
        onSave={(item) => {
          saveService(item)
          setEditing(false)
        }}
      />
    </div>
  )
}

function EditServiceSettingsModal({
  open,
  service,
  onClose,
  onSave,
}: {
  open: boolean
  service: ServiceItem
  onClose: () => void
  onSave: (item: ServiceItem) => void
}) {
  const [status, setStatus] = useState<'active' | 'disabled'>(service.status)
  const [npPrice, setNpPrice] = useState(String(service.perCountry.np?.basePrice ?? 0))
  const [inPrice, setInPrice] = useState(String(service.perCountry.in?.basePrice ?? 0))

  useEffect(() => {
    setStatus(service.status)
    setNpPrice(String(service.perCountry.np?.basePrice ?? 0))
    setInPrice(String(service.perCountry.in?.basePrice ?? 0))
  }, [service])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit service — ${service.name}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() =>
              onSave({
                ...service,
                status,
                basePrice: Number(npPrice) || 0,
                perCountry: {
                  ...service.perCountry,
                  np: { ...service.perCountry.np, basePrice: Number(npPrice) || 0, status },
                  in: { ...service.perCountry.in, basePrice: Number(inPrice) || 0, status },
                },
              })
            }
          >
            Save changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Changes apply to the live catalog immediately — pricing stays per-country so nothing leaks across markets.
        </p>
        <Select
          label="Service status"
          value={status}
          onChange={(event) => setStatus(event.target.value as 'active' | 'disabled')}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'disabled', label: 'Disabled' },
          ]}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Base price · Nepal (रू NPR)" type="number" value={npPrice} onChange={(event) => setNpPrice(event.target.value)} />
          <Input label="Base price · India (₹ INR)" type="number" value={inPrice} onChange={(event) => setInPrice(event.target.value)} />
        </div>
      </div>
    </Modal>
  )
}

function OverviewPanel({
  service,
  symbol,
  scopeCountry,
  countryCode,
}: {
  service: ServiceItem
  symbol: string
  scopeCountry?: string
  countryCode?: string
}) {
  const countries = countryCode ? [countryDashboards[countryCode]] : Object.values(countryDashboards)
  const trend = serviceRevenueTrend(service)
  const cityData = serviceBookingsByCity(service, scopeCountry)

  return (
    <CardBody className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink">Revenue Trend</h3>
          <div className="rounded-xl border border-line p-4">
            <LineChart data={trend} strokeColor={service.color} height={200} />
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink">Bookings by City {scopeCountry ? `· ${scopeCountry}` : ''}</h3>
          <div className="rounded-xl border border-line p-4">
            <BarChart data={cityData} height={200} barColor={service.color} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-2 text-sm font-semibold text-ink">About this service</h3>
          <p className="text-sm leading-relaxed text-muted">{service.description}</p>
          <h3 className="mt-5 mb-2 text-sm font-semibold text-ink">Pricing</h3>
          <div className="flex flex-wrap gap-1.5">
            {service.pricingTypes.map((type) => (
              <Badge key={type} tone={pricingTone[type]}>{humanize(type)}</Badge>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Detail label="Pricing model" value={service.cityPricing ? 'Varies by city' : 'Standard'} />
            <Detail label="Status" value={service.status} />
            <Detail label="Category" value={service.categoryId} />
          </dl>
        </div>
        <div className="space-y-3">
          <div className="rounded-xl bg-surface p-4">
            <h3 className="mb-3 text-sm font-semibold text-ink">Performance</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex justify-between"><span className="text-muted">Jobs completed</span><span className="font-medium text-ink">{service.jobs.toLocaleString()}</span></li>
              <li className="flex justify-between"><span className="text-muted">Revenue</span><span className="font-medium text-ink">{formatCurrencyWith(service.revenue, symbol)}</span></li>
              <li className="flex justify-between"><span className="text-muted">Rating</span><span className="font-medium text-ink">★ {service.rating.toFixed(1)}</span></li>
              <li className="flex justify-between"><span className="text-muted">Providers</span><span className="font-medium text-ink">{service.providers}</span></li>
              <li className="flex justify-between"><span className="text-muted">Avg. ticket</span><span className="font-medium text-ink">{formatCurrencyWith(Math.round(service.revenue / service.jobs), symbol)}</span></li>
            </ul>
          </div>
          <div className="rounded-xl border border-line p-4">
            <h3 className="mb-3 text-sm font-semibold text-ink">
              Country Availability {scopeCountry ? <span className="text-xs font-normal text-muted">· {scopeCountry} scope</span> : null}
            </h3>
            <ul className="space-y-3">
              {countries.map((entry) => {
                const price = service.perCountry[entry.code as 'np' | 'in']
                return (
                  <li key={entry.code} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm text-muted">
                      <span className="text-base">{entry.flag}</span>
                      {entry.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">
                        {price ? formatCurrencyWith(price.basePrice, price.currency === 'NPR' ? 'रू' : '₹') : '—'}
                      </span>
                      <Badge tone={price?.status === 'active' ? 'success' : 'danger'}>
                        {price?.status === 'active' ? 'Active' : 'Disabled'}
                      </Badge>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </CardBody>
  )
}

const FINANCE_PAGE_SIZE = 8

function FinancePanel({
  service,
  rows,
  metrics,
  symbol,
  scopeCountry,
  countryCode,
}: {
  service: ServiceItem
  rows: ServiceFinanceRow[]
  metrics: Metric[]
  symbol: string
  scopeCountry?: string
  countryCode?: string
}) {
  const [page, setPage] = useState(1)

  const columns: TableColumn<ServiceFinanceRow>[] = [
    { key: 'ref', header: 'Reference', render: (row) => <span className="font-medium text-ink">{row.ref}</span> },
    { key: 'date', header: 'Date', render: (row) => <span className="text-muted">{row.date}</span> },
    { key: 'type', header: 'Type', render: (row) => <Badge tone={txnTone[row.type]}>{humanize(row.type)}</Badge> },
    {
      key: 'description',
      header: 'Description',
      render: (row) => (
        <div>
          <p className="text-ink">{row.description}</p>
          <p className="text-xs text-muted">{row.account}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'success' ? 'success' : row.status === 'pending' ? 'warning' : 'danger'}>{row.status}</Badge>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (
        <span className={row.amount < 0 ? 'text-red-600' : 'font-medium text-ink'}>
          {row.amount < 0 ? '-' : ''}{formatCurrencyWith(Math.abs(row.amount), symbol)}
        </span>
      ),
    },
  ]

  const pageCount = Math.max(1, Math.ceil(rows.length / FINANCE_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = rows.slice((safePage - 1) * FINANCE_PAGE_SIZE, safePage * FINANCE_PAGE_SIZE)

  return (
    <div>
      <CardBody>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <StatCard key={metric.key} metric={metric} />
          ))}
        </section>
        <p className="mt-4 rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Finance for <span className="font-semibold text-ink">{service.name}</span> — settlement currency{' '}
          {symbol} {scopeCountry === 'Nepal' ? '(NPR · eSewa / Khalti)' : scopeCountry === 'India' ? '(INR · Razorpay / UPI)' : '(per country)'} ·
          commission held centrally by Mr. SKM. {countryCode ? `Scoped to ${scopeCountry}.` : 'Both countries combined.'}
        </p>
      </CardBody>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <Pagination page={safePage} pageCount={pageCount} total={rows.length} label="transactions" pageSize={FINANCE_PAGE_SIZE} onPage={setPage} />
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink capitalize">{value}</dd>
    </div>
  )
}

function ProvidersTable({ rows, onView }: { rows: Provider[]; onView: (provider: Provider) => void }) {
  const columns: TableColumn<Provider>[] = [
    {
      key: 'name',
      header: 'Provider',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.occupation} · {row.city}, {row.country}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (row) => <span className="text-sm text-muted">{row.email}</span> },
    { key: 'rating', header: 'Rating', render: (row) => (
        <span className="font-medium text-ink">★ {row.rating.toFixed(1)} <span className="text-muted">({row.reviews})</span></span>
      ) },
    { key: 'jobs', header: 'Jobs', align: 'right' },
    { key: 'kyc', header: 'KYC', render: (row) => <Badge tone={kycStatusTone[row.kyc]}>{row.kyc.replace('_', ' ')}</Badge> },
    { key: 'plan', header: 'Plan', render: (row) => <Badge tone={planTone[row.plan]}>{row.plan}</Badge> },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'danger'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => onView(row)}>View profile</Button>
        </div>
      ),
    },
  ]

  return rows.length > 0 ? (
    <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
  ) : (
    <CardBody>
      <EmptyState title="No providers" description="No verified providers for this service in this scope yet." />
    </CardBody>
  )
}

function CustomersTable({ rows }: { rows: Customer[] }) {
  const columns: TableColumn<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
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
    { key: 'city', header: 'City' },
    { key: 'segment', header: 'Segment', render: (row) => <Badge tone="info">{row.segment}</Badge> },
    { key: 'bookings', header: 'Bookings', align: 'right' },
    { key: 'spent', header: 'Spent', align: 'right', render: (row) => formatCurrency(row.spent) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>{row.status}</Badge>,
    },
  ]

  return rows.length > 0 ? (
    <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
  ) : (
    <CardBody>
      <EmptyState title="No customers" description="No customers have booked this service in this scope yet." />
    </CardBody>
  )
}

function BookingsTable({ rows }: { rows: Booking[] }) {
  const columns: TableColumn<Booking>[] = [
    { key: 'id', header: 'Booking', render: (row) => <span className="font-medium text-ink">{row.id}</span> },
    { key: 'customer', header: 'Customer' },
    { key: 'provider', header: 'Provider', render: (row) => row.provider || <span className="text-muted">Matching…</span> },
    { key: 'city', header: 'City' },
    { key: 'type', header: 'Type', render: (row) => <Badge tone="neutral">{humanize(row.type)}</Badge> },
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
  ]

  return rows.length > 0 ? (
    <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
  ) : (
    <CardBody>
      <EmptyState title="No bookings" description="No bookings for this service in this scope yet." />
    </CardBody>
  )
}

function ProfileModal({ provider, onClose, symbol }: { provider: Provider | null; onClose: () => void; symbol: string }) {
  return (
    <Modal open={provider !== null} onClose={onClose} title="Provider Profile" size="lg">
      {provider ? (
        <div>
          <div className="flex items-center gap-4">
            <Avatar name={provider.name} size="lg" />
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-ink">
                {provider.name}
                {provider.kyc === 'verified' ? <Badge tone="success">Verified</Badge> : null}
                <Badge tone={provider.status === 'active' ? 'success' : 'danger'}>{provider.status}</Badge>
              </h3>
              <p className="text-sm text-muted">{provider.occupation} · {provider.experience} experience</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {provider.skills.map((skill) => (
                  <Badge key={skill} tone="neutral">{skill}</Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <ProfileSection title="Contact">
                <ProfileRow label="Email" value={provider.email} />
                <ProfileRow label="Phone" value={provider.phone} />
              </ProfileSection>
              <ProfileSection title="Address">
                <ProfileRow label="Street" value={provider.address} />
                <ProfileRow label="City" value={provider.city} />
                <ProfileRow label="State" value={provider.state} />
                <ProfileRow label="Country" value={provider.country} />
              </ProfileSection>
              <ProfileSection title="Personal Details">
                <ProfileRow label="Date of Birth" value={provider.dob} />
                <ProfileRow label="Gender" value={provider.gender} />
                <ProfileRow label="Occupation" value={provider.occupation} />
                <ProfileRow label="Joined" value={provider.joined} />
                <ProfileRow label="Verified Since" value={provider.verifiedSince} />
              </ProfileSection>
            </div>
            <div className="space-y-4">
              <ProfileSection title="Identity & Citizenship">
                <ProfileRow label="Document" value={provider.citizenship.type} />
                <ProfileRow label="Document No." value={provider.citizenship.number} />
                <ProfileRow label="Issued In" value={provider.citizenship.issuedIn} />
                <ProfileRow label="Valid Until" value={provider.citizenship.validUntil} />
                <ProfileRow label="KYC Status" value={provider.kyc.replace('_', ' ')} />
              </ProfileSection>
              <ProfileSection title="Business">
                <ProfileRow label="Plan" value={provider.plan} />
                <ProfileRow label="Commission" value={`${provider.commissionRate}%`} />
                <ProfileRow label="Wallet Balance" value={formatCurrencyWith(provider.wallet, symbol)} />
                <ProfileRow label="Jobs Completed" value={String(provider.jobs)} />
                <ProfileRow label="Rating" value={`★ ${provider.rating.toFixed(1)} (${provider.reviews} reviews)`} />
              </ProfileSection>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function ProfileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{title}</h4>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="shrink-0 text-muted">{label}</span>
      <span className="text-right font-medium text-ink capitalize">{value}</span>
    </div>
  )
}

function ButtonLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:bg-surface"
    >
      {children}
    </Link>
  )
}
