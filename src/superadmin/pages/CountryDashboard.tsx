import { useMemo, useState, useEffect } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link, useParams } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Avatar } from '@/common/components/ui/Avatar'
import { Table } from '@/common/components/ui/Table'
import { Tabs } from '@/common/components/ui/Tabs'
import { StatCard } from '@/common/components/ui/StatCard'
import { LineChart } from '@/common/components/charts/LineChart'
import { BarChart } from '@/common/components/charts/BarChart'
import { DonutChart } from '@/common/components/charts/DonutChart'
import { EmptyState } from '@/common/components/ui/EmptyState'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { CreateAdminModal } from '@/superadmin/components/CreateAdminModal'
import {
  adminsOfCountry,
  bookingsOfCountry,
  countryDashboards,
  customersOfCountry,
  providersOfCountry,
  subscribersOfCountry,
} from '@/superadmin/data/countries'
import { bookingStatusTone, humanize, kycStatusTone, subscriptionStatusTone } from '@/common/utils/status'
import { formatCurrency, formatCurrencyWith } from '@/common/utils/format'
import { formatDate } from '@/common/utils/subscription'
import { providersOfService, servicesOfCountry, serviceCategories } from '@/superadmin/data/services'
import { registrationsOfCountry } from '@/superadmin/data/registrations'
import type { AdminUser, Booking, CountryDashboard, Customer, PackageMember, Provider, ServiceItem, TableColumn } from '@/common/types'
import type { RegistrationRequest } from '@/common/types/registration'

const memberTypeTone = {
  Customer: 'success',
  Provider: 'info',
  Business: 'warning',
} as const

const planTone = {
  Free: 'neutral',
  Bronze: 'warning',
  Silver: 'neutral',
  Golden: 'warning',
  Platinum: 'info',
  Diamond: 'success',
} as const

interface CountryUser {
  id: string
  name: string
  detail: string
  type: 'Customer' | 'Provider'
  city: string
  meta: string
  bookings: number
  spent: number
  status: string
}

export function CountryDashboard() {
  const { code } = useParams()
  const country = code ? countryDashboards[code.toLowerCase()] : undefined
  const [tab, setTab] = useState('users')
  const [createAdminOpen, setCreateAdminOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [adminVersion, setAdminVersion] = useState(0)
  const [settings, setSettings] = useLocalStorage<Record<string, { status: string; countryAdmin: string }>>(
    'sewa-direct:country-settings',
    {},
  )

  if (!country) {
    return (
      <Card className="mx-auto mt-16 max-w-lg">
        <CardBody>
          <EmptyState
            title="Country not found"
            description="This country dashboard does not exist yet."
            action={<ButtonLink to={href('/countries')}>Back to countries</ButtonLink>}
          />
        </CardBody>
      </Card>
    )
  }

  const config = settings[country.code] ?? { status: 'active', countryAdmin: country.countryAdmin }

  const providers = providersOfCountry(country.name)
  const bookings = bookingsOfCountry(country.name)
  const customers = customersOfCountry(country.name)
  const subscribers = subscribersOfCountry(country.name)
  const registrations = registrationsOfCountry(country.code)
  const countryAdmins = useMemo(
    () => adminsOfCountry(country.name),
    [country.name, adminVersion],
  )
  const countryServices = servicesOfCountry(country.code as 'np' | 'in')
  const servicesWithStats = countryServices.map((service) => ({
    ...service,
    liveProviders: providersOfService(service, country.name).length,
  }))

  const users: CountryUser[] = [
    ...customers.map((customer) => ({
      id: customer.id,
      name: customer.name,
      detail: customer.email,
      type: 'Customer' as const,
      city: customer.city,
      meta: customer.segment,
      bookings: customer.bookings,
      spent: customer.spent,
      status: customer.status,
    })),
    ...providers.map((provider) => ({
      id: provider.id,
      name: provider.name,
      detail: provider.skills.join(', '),
      type: 'Provider' as const,
      city: provider.city,
      meta: provider.plan,
      bookings: provider.jobs,
      spent: provider.wallet,
      status: provider.status,
    })),
  ]

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-4xl">{country.flag}</span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {country.name} Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-muted">
              Super Admin: <span className="font-medium text-ink">Mr. SKM</span>
              {' · '}Country Admin: <span className="font-medium text-ink">{config.countryAdmin}</span>
              {' · '}Currency: <span className="font-medium text-ink">{country.currency} ({country.symbol})</span>
              {config.status !== 'active' ? (
                <Badge tone="danger" className="ml-2">Market disabled</Badge>
              ) : null}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <ButtonLink to={href('/countries')}>All countries</ButtonLink>
          <ButtonLink to={href('/locations')}>Manage coverage</ButtonLink>
          <Button onClick={() => setSettingsOpen(true)}>Country settings</Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {country.metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Revenue Trend" subtitle={`Monthly gross revenue in ${country.currency}`} />
          <CardBody>
            <LineChart data={country.revenueTrend} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Revenue by Category" subtitle="Share of gross revenue" />
          <CardBody className="flex flex-col items-center gap-4">
            <DonutChart data={country.revenueByCategory} centerLabel={country.symbol} />
            <ul className="w-full space-y-2">
              {country.revenueByCategory.map((item) => (
                <li key={item.label} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                  <span className="font-medium text-ink">{item.value}%</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </section>

      <Card className="mt-4">
        <CardHeader title="Bookings by City" subtitle="This month" />
        <CardBody>
          <BarChart data={country.bookingsByCity} />
        </CardBody>
      </Card>

      <Card className="mt-4">
        <Tabs
          className="px-4 pt-2"
          items={[
            { key: 'users', label: 'Users', count: users.length },
            { key: 'services', label: 'Services', count: servicesWithStats.length },
            { key: 'providers', label: 'Providers', count: providers.length },
            { key: 'bookings', label: 'Bookings', count: bookings.length },
            { key: 'customers', label: 'Customers', count: customers.length },
            { key: 'subscriptions', label: 'Subscriptions', count: subscribers.length },
            { key: 'registrations', label: 'Registrations', count: registrations.length },
            { key: 'admins', label: 'Admins', count: countryAdmins.length },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab === 'users' ? <UsersTable rows={users} /> : null}
        {tab === 'services' ? <ServicesGrid services={servicesWithStats} code={country.code} symbol={country.symbol} /> : null}
        {tab === 'providers' ? <ProvidersTable rows={providers} /> : null}
        {tab === 'bookings' ? <BookingsTable rows={bookings} /> : null}
        {tab === 'customers' ? <CustomersTable rows={customers} /> : null}
        {tab === 'subscriptions' ? <SubscriptionsTable rows={subscribers} /> : null}
        {tab === 'registrations' ? <RegistrationsTable rows={registrations} /> : null}
        {tab === 'admins' ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">Admins — {country.name}</p>
                <p className="text-xs text-muted">Country, state / province and package admins created by Super Admin</p>
              </div>
              <Button onClick={() => setCreateAdminOpen(true)}>Create admin</Button>
            </div>
            <AdminsTable rows={countryAdmins} />
          </div>
        ) : null}
      </Card>

      <CreateAdminModal
        open={createAdminOpen}
        onClose={() => setCreateAdminOpen(false)}
        defaultCountryCode={country.code as 'np' | 'in'}
        onCreated={() => setAdminVersion((prev) => prev + 1)}
      />

      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={`Country settings — ${country.name}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSettingsOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                setSettings((prev) => ({
                  ...prev,
                  [country.code]: { ...config, countryAdmin: config.countryAdmin, status: config.status },
                }))
                setSettingsOpen(false)
              }}
            >
              Save settings
            </Button>
          </>
        }
      >
        <CountrySettingsForm
          initial={config}
          onApply={(patch) =>
            setSettings((prev) => ({
              ...prev,
              [country.code]: { ...(prev[country.code] ?? config), ...patch },
            }))
          }
        />
      </Modal>
    </div>
  )
}

function CountrySettingsForm({
  initial,
  onApply,
}: {
  initial: { status: string; countryAdmin: string }
  onApply: (patch: { status: string; countryAdmin: string }) => void
}) {
  const [countryAdmin, setCountryAdmin] = useState(initial.countryAdmin)
  const [status, setStatus] = useState(initial.status)

  useEffect(() => {
    setCountryAdmin(initial.countryAdmin)
    setStatus(initial.status)
  }, [initial.countryAdmin, initial.status])

  useEffect(() => {
    onApply({ countryAdmin, status })
  }, [countryAdmin, status])

  return (
    <div className="space-y-4">
      <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
        Market-level configuration. Disabling a market stops new bookings and hides it from the global view — the header badge confirms the change.
      </p>
      <Input label="Country admin" value={countryAdmin} onChange={(event) => setCountryAdmin(event.target.value)} />
      <Select
        label="Market status"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        options={[
          { value: 'active', label: 'Active' },
          { value: 'disabled', label: 'Disabled' },
        ]}
      />
    </div>
  )
}

function ServicesGrid({
  services,
  code,
  symbol,
}: {
  services: (ServiceItem & { liveProviders: number })[]
  code: string
  symbol: string
}) {
  return (
    <CardBody>
      {services.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => {
            const category = serviceCategories.find((cat) => cat.id === service.categoryId)
            const price = service.perCountry[code as 'np' | 'in']
            return (
              <Link
                key={service.id}
                to={href(`/countries/${code}/services/${service.slug}`)}
                className="group overflow-hidden rounded-xl border border-line bg-white transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
              >
                <div className="h-1 w-full" style={{ backgroundColor: service.color }} />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-semibold text-ink">{service.name}</h4>
                      <p className="text-xs text-muted">{category?.icon} {category?.name}</p>
                    </div>
                    <Badge tone={price?.status === 'active' ? 'success' : 'danger'}>
                      {price?.status === 'active' ? 'Live' : 'Disabled'}
                    </Badge>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <MiniStat label="Price" value={price ? formatCurrencyWith(price.basePrice, symbol) : '—'} />
                    <MiniStat label="Providers" value={String(service.liveProviders)} />
                    <MiniStat label="Jobs" value={service.jobs.toLocaleString()} />
                  </dl>
                  <p className="mt-3 flex items-center justify-between text-xs font-medium text-primary-600">
                    Open service dashboard
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <EmptyState title="No services" description="No services are live in this country yet." />
      )}
    </CardBody>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-1 py-2">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}

function UsersTable({ rows }: { rows: CountryUser[] }) {
  const columns: TableColumn<CountryUser>[] = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.detail}</p>
          </div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (row) => <Badge tone={memberTypeTone[row.type]}>{row.type}</Badge> },
    { key: 'city', header: 'City' },
    { key: 'meta', header: 'Segment / Plan', render: (row) => (
        <Badge tone={row.type === 'Provider' ? planTone[row.meta as keyof typeof planTone] ?? 'neutral' : 'info'}>{row.meta}</Badge>
      ) },
    { key: 'bookings', header: 'Bookings', align: 'right' },
    { key: 'spent', header: 'Spent', align: 'right', render: (row) => formatCurrency(row.spent) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'danger'}>{row.status}</Badge>,
    },
  ]

  return <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
}

function ProvidersTable({ rows }: { rows: Provider[] }) {
  const columns: TableColumn<Provider>[] = [
    {
      key: 'name',
      header: 'Provider',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.skills.join(', ')}</p>
          </div>
        </div>
      ),
    },
    { key: 'city', header: 'City' },
    { key: 'rating', header: 'Rating', render: (row) => (
        <span className="font-medium text-ink">★ {row.rating.toFixed(1)} <span className="text-muted">({row.reviews})</span></span>
      ) },
    { key: 'jobs', header: 'Jobs', align: 'right' },
    { key: 'kyc', header: 'KYC', render: (row) => <Badge tone={kycStatusTone[row.kyc]}>{row.kyc.replace('_', ' ')}</Badge> },
    { key: 'plan', header: 'Plan', render: (row) => <Badge tone={planTone[row.plan]}>{row.plan}</Badge> },
    { key: 'wallet', header: 'Wallet', align: 'right', render: (row) => formatCurrency(row.wallet) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'danger'}>{row.status}</Badge>,
    },
  ]

  return <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
}

function BookingsTable({ rows }: { rows: Booking[] }) {
  const columns: TableColumn<Booking>[] = [
    { key: 'id', header: 'Booking', render: (row) => <span className="font-medium text-ink">{row.id}</span> },
    { key: 'customer', header: 'Customer' },
    { key: 'provider', header: 'Provider', render: (row) => row.provider || <span className="text-muted">Matching…</span> },
    { key: 'service', header: 'Service' },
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

  return <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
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

  return <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
}

function SubscriptionsTable({ rows }: { rows: PackageMember[] }) {
  const [memberRows, setMemberRows] = useState<PackageMember[]>(rows)

  useEffect(() => {
    setMemberRows(rows)
  }, [rows])

  const toggle = (id: string) =>
    setMemberRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, status: row.status === 'active' ? ('suspended' as const) : ('active' as const) } : row,
      ),
    )
  const columns: TableColumn<PackageMember>[] = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <div className="mt-0.5">
              <Badge tone={memberTypeTone[row.type]}>{row.type}</Badge>
            </div>
          </div>
        </div>
      ),
    },
    { key: 'place', header: 'Place' },
    { key: 'package', header: 'Package', render: (row) => <Badge tone={planTone[row.package]}>{row.package}</Badge> },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={subscriptionStatusTone[row.status]}>{humanize(row.status)}</Badge>,
    },
    {
      key: 'expiresAt',
      header: 'Expires',
      render: (row) =>
        !row.expiresAt || row.package === 'Free' ? '—' : (
          <div>
            <p className="font-medium text-ink">{formatDate(row.expiresAt)}</p>
            <p className="text-xs text-muted">grace until {formatDate(row.graceUntil)}</p>
          </div>
        ),
    },
    { key: 'amount', header: 'Amount', align: 'right', render: (row) => (row.amount > 0 ? formatCurrency(row.amount) : '—') },
    { key: 'spend', header: 'Spend', align: 'right', render: (row) => formatCurrency(row.spend) },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex justify-end gap-1">
          {row.status === 'active' ? (
            <Button variant="ghost" size="sm" className="text-red-600" onClick={() => toggle(row.id)}>Suspend</Button>
          ) : (
            <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => toggle(row.id)}>Activate</Button>
          )}
        </div>
      ),
    },
  ]

  return <Table columns={columns} rows={memberRows} rowKey={(row) => row.id} />
}

const registrationStatusTone = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
} as const

function RegistrationsTable({ rows }: { rows: RegistrationRequest[] }) {
  const columns: TableColumn<RegistrationRequest>[] = [
    {
      key: 'name',
      header: 'Requester',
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
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Badge tone={row.role === 'Admin' ? 'warning' : row.role === 'Business' ? 'success' : 'info'}>
          {row.role === 'Admin' ? 'Package Admin' : row.role}
        </Badge>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.city}</p>
          <p className="text-xs text-muted">{row.state}</p>
        </div>
      ),
    },
    { key: 'package', header: 'Package', render: (row) => <Badge tone={planTone[row.package as keyof typeof planTone] ?? 'neutral'}>{row.package}</Badge> },
    { key: 'requestedAt', header: 'Requested' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={registrationStatusTone[row.status]}>
          {humanize(row.status)}
          {row.status === 'approved' && row.decidedBy ? ` by ${row.decidedBy}` : ''}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex justify-end">
          {row.status === 'pending' ? (
            <Badge tone="info">Awaiting Super Admin</Badge>
          ) : (
            <span className="text-xs text-muted">{row.decidedAt}</span>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-line bg-primary-50/60 px-5 py-3 text-xs text-primary-900">
        <Badge tone="info">Auto-routed</Badge>
        Requests from the public registration form land in this country queue. Approval happens in the Super Admin
        dashboard — approved entries are provisioned automatically.
      </div>
      <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
    </div>
  )
}

function AdminsTable({ rows }: { rows: AdminUser[] }) {
  const columns: TableColumn<AdminUser>[] = [
    {
      key: 'name',
      header: 'Admin',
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
    { key: 'role', header: 'Role', render: (row) => <Badge tone="info">{row.role}</Badge> },
    { key: 'scope', header: 'Scope', render: (row) => <Badge tone="neutral">{row.scope}</Badge> },
    {
      key: 'twoFa',
      header: '2FA',
      render: (row) => <Badge tone={row.twoFa ? 'success' : 'warning'}>{row.twoFa ? 'Enabled' : 'Required'}</Badge>,
    },
    { key: 'lastLogin', header: 'Last Login' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'active' ? 'success' : row.status === 'invited' ? 'info' : 'danger'}>
          {row.status}
        </Badge>
      ),
    },
  ]

  return <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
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