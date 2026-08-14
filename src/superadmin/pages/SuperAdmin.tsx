import { useMemo, useState } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { StatCard } from '@/common/components/ui/StatCard'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Toggle } from '@/common/components/ui/Toggle'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { Avatar } from '@/common/components/ui/Avatar'
import { LineChart } from '@/common/components/charts/LineChart'
import { countryDashboards, adminsOfCountry, customersOfCountry, providersOfCountry, subscribersOfCountry } from '@/superadmin/data/countries'
import { providers, admins as seedAdmins } from '@/superadmin/data/people'
import { allAdmins, isSuperAdmin } from '@/superadmin/data/admins'
import { statesOf } from '@/superadmin/data/geo'
import { loadServices, saveService, serviceCategories, servicesOfCountry, slugify } from '@/superadmin/data/services'
import { auditLog } from '@/superadmin/data/ops'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { formatCurrencyWith } from '@/common/utils/format'
import { decideRequest, loadRegistrations } from '@/superadmin/data/registrations'
import type { AdminUser, BadgeTone, Metric, ServiceItem, TableColumn } from '@/common/types'
import type { RegistrationRequest } from '@/common/types/registration'

const regionStatus = [
  { code: 'np', flag: '🇳🇵', name: 'Nepal Region', dataCenter: 'Kathmandu DC', latency: '42 ms', uptime: '99.98%', incidents: 0, status: 'Operational' },
  { code: 'in', flag: '🇮🇳', name: 'India Region', dataCenter: 'Mumbai DC', latency: '38 ms', uptime: '99.95%', incidents: 1, status: 'Operational' },
]

const policies = [
  { id: 'kyc', name: 'KYC & Identity Verification', description: 'Required identity document per country before provider activation.', cascade: true, detail: '🇳🇵 Citizenship Card · 🇮🇳 Aadhaar / PAN' },
  { id: 'residency', name: 'Data Residency', description: 'All user data stays inside the country of origin — no cross-border storage.', cascade: true, detail: '🇳🇵 Kathmandu DC · 🇮🇳 Mumbai DC' },
  { id: 'commission', name: 'Commission & Payout Schedule', description: 'Default commission tiers and weekly payout cycle, overridable per country.', cascade: true, detail: '4–15% by plan · Weekly payouts' },
  { id: 'dispute', name: 'Dispute & Refund SLA', description: 'Resolution timelines enforced across both countries.', cascade: false, detail: '48 h investigation · 72 h refund' },
]

const permissionPool = [
  'Read providers', 'Read bookings', 'Approve service start', 'Resolve disputes', 'Export reports',
  'Manage districts', 'Suspend local provider', 'Assign city admins', 'State analytics', 'KYC review',
  'KYC approve', 'Commission view', 'Country finance', 'Pricing override', 'Suspend state admin',
  'Process payouts', 'Refund approvals', 'Manage campaigns',
]

const rolePermissionMap: Record<string, string[]> = {
  'Super Admin': ['All permissions — Global', 'Country CRUD', 'Package pricing', 'Sensitive actions'],
  'Country Admin': ['All state rights', 'Country finance', 'Pricing override', 'KYC approve', 'Suspend state admin'],
  'Operations Admin': ['All state rights', 'Country finance', 'Pricing override', 'KYC approve', 'Suspend state admin'],
  'State Admin': ['All district rights', 'State analytics', 'KYC review', 'Commission view'],
  'District Admin': ['All city rights', 'Manage districts', 'Suspend local provider', 'Assign city admins'],
  'City Admin': ['Read providers', 'Read bookings', 'Approve service start', 'Resolve disputes', 'Export city report'],
  'KYC Admin': ['Read KYC', 'Review documents', 'KYC approve'],
  'Finance Admin': ['Country finance', 'Process payouts', 'Refund approvals'],
  'Support Admin': ['Read tickets', 'Resolve disputes', 'Refund approvals'],
  'Marketing Admin': ['Manage campaigns', 'Pricing override'],
}

const roleOptions = ['All roles', ...Object.keys(rolePermissionMap)]
const scopeOptions = ['All scopes', 'Global', 'Nepal', 'India', 'Bagmati', 'Gandaki', 'Koshi', 'Lumbini', 'Delhi', 'Maharashtra', 'Karnataka', 'Uttar Pradesh', 'Kathmandu', 'Lalitpur', 'Pokhara', 'New Delhi', 'Mumbai', 'Bengaluru', 'Lucknow']

export function SuperAdmin() {
  const [serviceList, setServiceList] = useState<ServiceItem[]>(() => loadServices())
  const [addOpen, setAddOpen] = useState(false)
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(serviceCategories[0].id)
  const [npPrice, setNpPrice] = useState('')
  const [inPrice, setInPrice] = useState('')
  const [description, setDescription] = useState('')
  const [cascades, setCascades] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(policies.map((policy) => [policy.id, policy.cascade])),
  )

  const dashboards = Object.values(countryDashboards)
  const totalRevenue = dashboards.reduce((sum, country) => sum + country.metrics[0].value, 0)
  const payoutsDue = providers.reduce((sum, provider) => sum + provider.wallet, 0)

  const npUsers = customersOfCountry('Nepal').length + providersOfCountry('Nepal').length
  const inUsers = customersOfCountry('India').length + providersOfCountry('India').length

  const isolationRows = [
    { capability: 'Currency', np: 'NPR (रू)', in: 'INR (₹)', control: 'Per-country pricing' },
    { capability: 'Data Residency', np: 'Kathmandu DC', in: 'Mumbai DC', control: 'Enforced by policy' },
    { capability: 'KYC Identity', np: 'Citizenship Card', in: 'Aadhaar / PAN', control: 'Global policy' },
    { capability: 'Country Admin', np: 'Prakash Karki', in: 'Neha Kapoor', control: 'Assign / revoke' },
    { capability: 'Admins', np: String(adminsOfCountry('Nepal').length), in: String(adminsOfCountry('India').length), control: 'Global Teams' },
    { capability: 'Users', np: String(npUsers), in: String(inUsers), control: 'Central directory' },
    { capability: 'Live Services', np: String(servicesOfCountry('np').length), in: String(servicesOfCountry('in').length), control: 'Add / disable' },
    { capability: 'Subscriptions', np: String(subscribersOfCountry('Nepal').length), in: String(subscribersOfCountry('India').length), control: 'Package tiers' },
  ]

  const combinedTrend = useMemo(() => {
    const [np, in_] = dashboards
    return np.revenueTrend.map((point, index) => ({
      label: point.label,
      value: point.value + (in_?.revenueTrend[index]?.value ?? 0),
    }))
  }, [dashboards])

  const metrics: Metric[] = [
    { key: 'revenue', label: 'Gross Revenue (Global)', value: totalRevenue, delta: 14.1, trend: 'up', format: 'currency', currencySymbol: '₹' },
    { key: 'commission', label: 'Commission Earned', value: Math.round(totalRevenue * 0.112), delta: 10.6, trend: 'up', format: 'currency', currencySymbol: '₹' },
    { key: 'payouts', label: 'Payouts Due (Wallets)', value: payoutsDue, delta: 4.8, trend: 'up', format: 'currency', currencySymbol: '₹' },
    { key: 'providers', label: 'Registered Providers', value: providers.length, delta: 7.2, trend: 'up', format: 'number' },
  ]

  const handleAdd = () => {
    if (!name.trim()) return
    const item: ServiceItem = {
      id: `svc-${Date.now()}`,
      slug: slugify(name),
      categoryId,
      name: name.trim(),
      description: description.trim() || 'Newly added service — details coming soon.',
      color: '#6b7075',
      pricingTypes: ['fixed'],
      basePrice: Number(npPrice) || 0,
      perCountry: {
        np: { basePrice: Number(npPrice) || 0, currency: 'NPR', status: 'active' },
        in: { basePrice: Number(inPrice) || 0, currency: 'INR', status: 'active' },
      },
      providers: 0,
      jobs: 0,
      revenue: 0,
      rating: 0,
      cityPricing: false,
      status: 'active',
    }
    saveService(item)
    setServiceList(loadServices())
    setAddOpen(false)
    setName('')
    setNpPrice('')
    setInPrice('')
    setDescription('')
  }

  return (
    <div>
      <PageHeader
        title="Super Admin Dashboard"
        description="Mr. SKM's global control room — country management, location hierarchy, finance and every service, all isolated per country."
        actions={<Badge tone="info">Mr. SKM · Super Admin</Badge>}
      />

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setAddOpen(true)}>+ Add service</Button>
        <Link
          to={href('/admins')}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
        >
          Invite admin
        </Link>
        <Link
          to={href('/packages')}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
        >
          Manage packages
        </Link>
        <Link
          to={href('/locations')}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
        >
          Location manager
        </Link>
        <Link
          to={href('/audit')}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
        >
          Audit log
        </Link>
        <span className="ml-auto hidden text-xs text-muted sm:block">
          Isolation: data + role level · enforced per country
        </span>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Platform Health</h2>
          <Badge tone="success">All regions operational</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {regionStatus.map((region) => (
            <div key={region.code} className="rounded-2xl border border-line bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span className="text-lg">{region.flag}</span> {region.name}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  {region.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">{region.dataCenter}</p>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                <HealthStat label="Latency" value={region.latency} />
                <HealthStat label="Uptime" value={region.uptime} />
                <HealthStat label="Incidents" value={String(region.incidents)} />
              </dl>
            </div>
          ))}
          <div className="flex flex-col justify-between rounded-2xl border border-dashed border-line bg-surface/50 p-4">
            <p className="text-sm font-medium text-ink">Global Platform</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Central governance from one console. Each country runs isolated with its own admins, users, currency and data — managed by you.
            </p>
            <p className="mt-2 text-xs font-medium text-primary-600">Isolation enforced at data + role level</p>
          </div>
        </div>
      </section>

      <LocationHierarchy />

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Country Management</h2>
          <Badge tone="success">2 countries live</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {dashboards.map((country) => (
            <Link
              key={country.code}
              to={href(`/countries/${country.code}`)}
              className="group rounded-2xl border border-line bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{country.flag}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink">{country.name}</h3>
                    <p className="text-xs text-muted">Country Admin: {country.countryAdmin}</p>
                  </div>
                </div>
                <Badge tone="success">Live</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <CountryStat label="Revenue" value={formatCurrencyWith(country.metrics[0].value, country.symbol)} />
                <CountryStat label="Bookings" value={String(country.metrics[1].value)} />
                <CountryStat label="Providers" value={String(country.metrics[2].value)} />
                <CountryStat label="Subscribers" value={String(country.metrics[3].value)} />
              </dl>
              <p className="mt-4 flex items-center justify-between text-sm font-medium text-primary-600">
                Open {country.name} dashboard
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Tenant Isolation Matrix</h2>
          <Badge tone="info">Fully isolated · centrally managed</Badge>
        </div>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-6 py-3 font-semibold">Capability</th>
                  <th className="px-6 py-3 font-semibold">🇳🇵 Nepal</th>
                  <th className="px-6 py-3 font-semibold">🇮🇳 India</th>
                  <th className="px-6 py-3 font-semibold">Central Control</th>
                </tr>
              </thead>
              <tbody>
                {isolationRows.map((row) => (
                  <tr key={row.capability} className="border-b border-line last:border-0">
                    <td className="px-6 py-3 font-medium text-ink">{row.capability}</td>
                    <td className="px-6 py-3 text-muted">{row.np}</td>
                    <td className="px-6 py-3 text-muted">{row.in}</td>
                    <td className="px-6 py-3">
                      <Badge tone="info">{row.control}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Global Finance</h2>
          <Badge tone="info">Both countries combined</Badge>
        </div>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <StatCard key={metric.key} metric={metric} />
          ))}
        </section>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Combined Revenue Trend" subtitle="NPR + INR gross revenue, converted basis" />
            <CardBody>
              <LineChart data={combinedTrend} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Country Split" subtitle="Gross revenue by country" />
            <CardBody className="space-y-4">
              {dashboards.map((country) => {
                const share = Math.round((country.metrics[0].value / totalRevenue) * 100)
                return (
                  <div key={country.code}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-ink">{country.flag} {country.name}</span>
                      <span className="font-semibold text-ink">
                        {formatCurrencyWith(country.metrics[0].value, country.symbol)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${share}%`, backgroundColor: country.code === 'np' ? '#dc143c' : '#ff9933' }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted">{share}% of global revenue</p>
                  </div>
                )
              })}
              <div className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
                Each country settles in its own currency. Conversion is computed centrally by Mr. SKM for consolidated reporting.
              </div>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Policies & Governance</h2>
          <Badge tone="info">Cascades to both countries</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {policies.map((policy) => (
            <div key={policy.id} className="rounded-2xl border border-line bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-ink">{policy.name}</h3>
                <Toggle
                  checked={cascades[policy.id]}
                  onChange={(value) => setCascades((prev) => ({ ...prev, [policy.id]: value }))}
                  label={`Cascade ${policy.name}`}
                />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{policy.description}</p>
              <p className="mt-2.5 rounded-lg bg-surface px-2.5 py-1.5 text-xs font-medium text-ink">{policy.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Global Teams</h2>
          <Link
            to={href('/admins')}
            className="inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            Manage all admins →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <TeamCard flag="🌐" name="Global Team" scope="Global" count={seedAdmins.filter((admin) => admin.scope === "Global").length} to={href('/admins')} />
          <TeamCard flag="🇳🇵" name="Nepal Team" scope="Nepal + states" count={seedAdmins.filter((admin) => admin.scope === "Nepal").length} to={href('/admins')} />
          <TeamCard flag="🇮🇳" name="India Team" scope="India + states" count={seedAdmins.filter((admin) => admin.scope === "India").length} to={href('/admins')} />
        </div>
      </section>

      <AdminPermissions />

      <RegistrationRequests />

      <ActivityLog />

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Services ({serviceList.length}) — each with its own dashboard
          </h2>
          <Button size="sm" onClick={() => setAddOpen(true)}>+ Add service</Button>
        </div>
        <ServicesGrid services={serviceList} />
      </section>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Service"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!name.trim()}>Create service</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Service name" placeholder="e.g. CCTV Installation" value={name} onChange={(e) => setName(e.target.value)} />
          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={serviceCategories.map((cat) => ({ value: cat.id, label: `${cat.icon} ${cat.name}` }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Base price · Nepal (रू NPR)" type="number" placeholder="0" value={npPrice} onChange={(e) => setNpPrice(e.target.value)} />
            <Input label="Base price · India (₹ INR)" type="number" placeholder="0" value={inPrice} onChange={(e) => setInPrice(e.target.value)} />
          </div>
          <Input label="Description" placeholder="Short description shown on the dashboard" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </Modal>
    </div>
  )
}

function LocationHierarchy() {
  const [countryId, setCountryId] = useState<'np' | 'in'>('np')
  const country = countryId === 'np'
    ? { flag: '🇳🇵', name: 'Nepal', totalProviders: 1240, color: '#dc143c' }
    : { flag: '🇮🇳', name: 'India', totalProviders: 2310, color: '#ff9933' }
  const states = statesOf(countryId)

  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Global Location Hierarchy</h2>
        <div className="flex gap-1 rounded-lg border border-line bg-white p-1">
          {(['np', 'in'] as const).map((code) => (
            <button
              key={code}
              onClick={() => setCountryId(code)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                countryId === code ? 'bg-primary-600 text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {code === 'np' ? '🇳🇵 Nepal' : '🇮🇳 India'}
            </button>
          ))}
        </div>
      </div>
      <Card>
        <CardHeader
          title={`${country.flag} ${country.name} — States & Coverage`}
          subtitle={`${states.length} states · Country → State → District → City → Ward`}
        />
        <CardBody className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {states.map((state) => {
            const share = Math.round((state.providers / country.totalProviders) * 100)
            return (
              <div key={state.id} className="rounded-xl border border-line p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink">{state.name}</p>
                  <Badge tone="info">{state.districts} districts</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {state.districts} districts · {state.providers.toLocaleString()} providers · {share}% of {country.name}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface">
                  <div className="h-full rounded-full" style={{ width: `${share}%`, backgroundColor: country.color }} />
                </div>
              </div>
            )
          })}
          <Link
            to={href('/locations')}
            className="flex items-center justify-between rounded-xl border border-dashed border-line bg-surface/50 p-4 text-sm font-medium text-primary-600 transition-colors hover:border-primary-300 hover:bg-primary-50"
          >
            Drill into districts, cities & ward coverage
            <span>→</span>
          </Link>
        </CardBody>
      </Card>
    </section>
  )
}

const PERM_PAGE_SIZE = 8

function AdminPermissions() {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('All scopes')
  const [role, setRole] = useState('All roles')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [overrides, setOverrides] = useLocalStorage<Record<string, string[]>>('superadmin:perm-overrides', {})

  const filtered = useMemo(() => {
    return allAdmins().filter((admin) => {
      const matchesQuery =
        query === '' ||
        admin.name.toLowerCase().includes(query.toLowerCase()) ||
        admin.email.toLowerCase().includes(query.toLowerCase()) ||
        admin.role.toLowerCase().includes(query.toLowerCase())
      const matchesScope = scope === 'All scopes' || admin.scope === scope
      const matchesRole = role === 'All roles' || admin.role === role
      return matchesQuery && matchesScope && matchesRole
    })
  }, [query, scope, role])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PERM_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * PERM_PAGE_SIZE, safePage * PERM_PAGE_SIZE)

  const permissionsOf = (admin: AdminUser) =>
    overrides[admin.id] ?? rolePermissionMap[admin.role] ?? rolePermissionMap['City Admin']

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
    { key: 'scope', header: 'Location Scope', render: (row) => <Badge tone="neutral">{row.scope}</Badge> },
    {
      key: 'permissions',
      header: 'Permissions',
      render: (row) => (
        <div className="flex max-w-[300px] flex-wrap gap-1">
          {permissionsOf(row).slice(0, 3).map((permission) => (
            <Badge key={permission} tone="success">{permission}</Badge>
          ))}
          {permissionsOf(row).length > 3 ? <Badge tone="neutral">+{permissionsOf(row).length - 3} more</Badge> : null}
        </div>
      ),
    },
    {
      key: 'twoFa',
      header: '2FA',
      align: 'center',
      render: (row) => (row.twoFa ? <Badge tone="success">On</Badge> : <Badge tone="danger">Off</Badge>),
    },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status === 'active' ? 'success' : row.status === 'invited' ? 'warning' : 'danger'}>{row.status}</Badge> },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        isSuperAdmin(row) ? (
          <span className="block text-right text-xs text-muted">👑 Locked</span>
        ) : (
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setEditing(row)}>Edit permissions</Button>
          </div>
        ),
    },
  ]

  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Global Admin Permissions</h2>
        <Badge tone="info">{allAdmins().length} admins · centrally enforced</Badge>
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <Input
            className="w-64"
            placeholder="Search name, email or role…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
          />
          <Select
            className="w-44"
            value={scope}
            onChange={(event) => {
              setScope(event.target.value)
              setPage(1)
            }}
            options={scopeOptions.map((value) => ({ value, label: value }))}
          />
          <Select
            className="w-48"
            value={role}
            onChange={(event) => {
              setRole(event.target.value)
              setPage(1)
            }}
            options={roleOptions.map((value) => ({ value, label: value }))}
          />
          <span className="ml-auto text-xs text-muted">Permissions inherit from role template</span>
        </div>
        {visible.length > 0 ? (
          <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
        ) : (
          <CardBody>
            <p className="py-10 text-center text-sm text-muted">No admins match these filters. Widen the search.</p>
          </CardBody>
        )}
        <PaginationBar
          page={safePage}
          pageCount={pageCount}
          from={(safePage - 1) * PERM_PAGE_SIZE + 1}
          to={Math.min(safePage * PERM_PAGE_SIZE, filtered.length)}
          total={filtered.length}
          label="admins"
          onPage={setPage}
        />
      </Card>
      <EditPermissionsModal
        admin={editing}
        current={editing ? permissionsOf(editing) : []}
        onClose={() => setEditing(null)}
        onSave={(permissions) => {
          if (editing) setOverrides((prev) => ({ ...prev, [editing.id]: permissions }))
          setEditing(null)
        }}
      />
    </section>
  )
}

function EditPermissionsModal({
  admin,
  current,
  onClose,
  onSave,
}: {
  admin: AdminUser | null
  current: string[]
  onClose: () => void
  onSave: (permissions: string[]) => void
}) {
  const [selected, setSelected] = useState<string[]>(current)

  const toggle = (permission: string) => {
    setSelected((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission],
    )
  }

  return (
    <Modal
      open={admin !== null}
      onClose={onClose}
      title={`Permissions — ${admin?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave(selected)}>Save permissions</Button>
        </>
      }
    >
      {admin ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Role</p>
              <p className="mt-1 font-medium text-ink">{admin.role}</p>
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Scope</p>
              <p className="mt-1 font-medium text-ink">{admin.scope}</p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Assign permissions</p>
            <div className="flex flex-wrap gap-2">
              {permissionPool.map((permission) => (
                <label
                  key={permission}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    selected.includes(permission)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-line text-ink hover:border-primary-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(permission)}
                    onChange={() => toggle(permission)}
                    className="h-3.5 w-3.5 accent-primary-600"
                  />
                  {permission}
                </label>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

const ACTIVITY_PAGE_SIZE = 8

function ActivityLog() {
  const [scope, setScope] = useState('All scopes')
  const [result, setResult] = useState('All results')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return auditLog.filter((entry) => {
      const matchesScope = scope === 'All scopes' || entry.scope === scope
      const matchesResult = result === 'All results' || entry.result === result
      return matchesScope && matchesResult
    })
  }, [scope, result])

  const pageCount = Math.max(1, Math.ceil(filtered.length / ACTIVITY_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * ACTIVITY_PAGE_SIZE, safePage * ACTIVITY_PAGE_SIZE)

  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Recent Global Activity</h2>
        <div className="flex items-center gap-2">
          <Select
            className="w-44"
            value={scope}
            onChange={(event) => {
              setScope(event.target.value)
              setPage(1)
            }}
            options={['All scopes', 'Global', 'Nepal', 'India', 'Kathmandu', 'Maharashtra'].map((value) => ({ value, label: value }))}
          />
          <Select
            className="w-40"
            value={result}
            onChange={(event) => {
              setResult(event.target.value)
              setPage(1)
            }}
            options={['All results', 'success', 'denied'].map((value) => ({ value, label: value }))}
          />
          <Link
            to={href('/audit')}
            className="inline-flex h-10 items-center rounded-lg px-3 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            View full audit log →
          </Link>
        </div>
      </div>
      <Card>
        <div className="divide-y divide-line">
          {visible.map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3">
              <span className="w-32 shrink-0 text-xs text-muted">{entry.timestamp}</span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="font-medium text-ink">{entry.actor}</span>
                <span className="text-muted"> · {entry.action} </span>
                <span className="font-medium text-ink">{entry.resource}</span>
              </span>
              <Badge tone="neutral">{entry.scope}</Badge>
              <Badge tone={entry.result === 'success' ? 'success' : 'danger'}>{entry.result}</Badge>
            </div>
          ))}
          {visible.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted">No activity matches these filters.</p>
          ) : null}
        </div>
        <PaginationBar
          page={safePage}
          pageCount={pageCount}
          from={(safePage - 1) * ACTIVITY_PAGE_SIZE + 1}
          to={Math.min(safePage * ACTIVITY_PAGE_SIZE, filtered.length)}
          total={filtered.length}
          label="events"
          onPage={setPage}
        />
      </Card>
    </section>
  )
}

const SERVICE_PAGE_SIZE = 6

function ServicesGrid({ services }: { services: ServiceItem[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return services.filter((service) => {
      const categoryInfo = serviceCategories.find((cat) => cat.id === service.categoryId)
      const matchesQuery =
        query === '' ||
        service.name.toLowerCase().includes(query.toLowerCase()) ||
        (categoryInfo?.name ?? '').toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'All categories' || service.categoryId === category
      return matchesQuery && matchesCategory
    })
  }, [query, category, services])

  const pageCount = Math.max(1, Math.ceil(filtered.length / SERVICE_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * SERVICE_PAGE_SIZE, safePage * SERVICE_PAGE_SIZE)

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <Input
          className="w-64"
          placeholder="Search services…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
        />
        <Select
          className="w-52"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setPage(1)
          }}
          options={[
            { value: 'All categories', label: 'All categories' },
            ...serviceCategories.map((cat) => ({ value: cat.id, label: `${cat.icon} ${cat.name}` })),
          ]}
        />
        <span className="ml-auto text-xs text-muted">
          {filtered.length} of {services.length} services
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((service) => {
          const categoryInfo = serviceCategories.find((cat) => cat.id === service.categoryId)
          return (
            <Link
              key={service.id}
              to={href(`/services/${service.slug}`)}
              className="group overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: service.color }} />
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-ink">{service.name}</h3>
                    <p className="text-xs text-muted">{categoryInfo?.icon} {categoryInfo?.name}</p>
                  </div>
                  <Badge tone={service.status === 'active' ? 'success' : 'neutral'}>{service.status}</Badge>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-muted">{service.description}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2">
                  <ServiceStat label="Providers" value={String(service.providers)} />
                  <ServiceStat label="Jobs" value={service.jobs.toLocaleString()} />
                  <ServiceStat label="Revenue" value={formatCurrencyWith(service.revenue, '₹')} />
                </dl>
                <p className="mt-4 flex items-center justify-between text-sm font-medium text-primary-600">
                  Open dashboard
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </p>
              </div>
            </Link>
          )
        })}
        {visible.length === 0 ? (
          <p className="col-span-full py-10 text-center text-sm text-muted">No services match these filters.</p>
        ) : null}
      </div>
      <PaginationBar
        page={safePage}
        pageCount={pageCount}
        from={(safePage - 1) * SERVICE_PAGE_SIZE + 1}
        to={Math.min(safePage * SERVICE_PAGE_SIZE, filtered.length)}
        total={filtered.length}
        label="services"
        onPage={setPage}
      />
    </Card>
  )
}

const REQ_PAGE_SIZE = 6

const requestPlanTone: Record<string, BadgeTone> = {
  Free: 'neutral',
  Bronze: 'warning',
  Silver: 'neutral',
  Golden: 'warning',
  Platinum: 'info',
  Diamond: 'success',
}

function RegistrationRequests() {
  const [requests, setRequests] = useState<RegistrationRequest[]>(() => loadRegistrations())
  const [country, setCountry] = useState('All countries')
  const [status, setStatus] = useState('All statuses')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const pending = requests.filter((request) => request.status === 'pending')

  const filtered = useMemo(() => {
    return requests.filter((request) => {
      const matchesCountry = country === 'All countries' || request.country === country
      const matchesStatus = status === 'All statuses' || request.status === status
      const matchesQuery =
        query === '' ||
        request.name.toLowerCase().includes(query.toLowerCase()) ||
        request.email.toLowerCase().includes(query.toLowerCase()) ||
        request.city.toLowerCase().includes(query.toLowerCase())
      return matchesCountry && matchesStatus && matchesQuery
    })
  }, [requests, country, status, query])

  const pageCount = Math.max(1, Math.ceil(filtered.length / REQ_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * REQ_PAGE_SIZE, safePage * REQ_PAGE_SIZE)

  const act = (requestId: string, decision: 'approved' | 'rejected') => {
    decideRequest(requestId, decision, 'Mr. SKM')
    setRequests(loadRegistrations())
  }

  const columns: TableColumn<RegistrationRequest>[] = [
    {
      key: 'name',
      header: 'Requester',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.email} · {row.phone}</p>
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
      header: 'Routed To',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.country === 'India' ? '🇮🇳' : '🇳🇵'} {row.country}</p>
          <p className="text-xs text-muted">{row.city}, {row.state}</p>
        </div>
      ),
    },
    { key: 'package', header: 'Package', render: (row) => <Badge tone={requestPlanTone[row.package] ?? 'neutral'}>{row.package}</Badge> },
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
      render: (row) =>
        row.status === 'pending' ? (
          <div className="flex justify-end gap-2">
            <Button size="sm" onClick={() => act(row.id, 'approved')}>
              Approve & provision
            </Button>
            <Button size="sm" variant="danger" onClick={() => act(row.id, 'rejected')}>
              Reject
            </Button>
          </div>
        ) : (
          <span className="block text-right text-xs text-muted">
            {row.decidedBy} · {row.decidedAt}
          </span>
        ),
    },
  ]

  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Registration Requests</h2>
        {pending.length > 0 ? (
          <Badge tone="warning">{pending.length} pending approval</Badge>
        ) : (
          <Badge tone="success">Queue clear</Badge>
        )}
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <Input
            className="w-64"
            placeholder="Search name, email or city…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
          />
          <Select
            className="w-44"
            value={country}
            onChange={(event) => {
              setCountry(event.target.value)
              setPage(1)
            }}
            options={['All countries', 'India', 'Nepal'].map((value) => ({ value, label: value }))}
          />
          <Select
            className="w-44"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            options={['All statuses', 'pending', 'approved', 'rejected'].map((value) => ({ value, label: value }))}
          />
          <span className="ml-auto text-xs text-muted">
            {filtered.length} of {requests.length} requests
          </span>
        </div>
        <div className="flex items-center gap-2 border-b border-line bg-primary-50/60 px-5 py-3 text-xs text-primary-900">
          <Badge tone="info">Auto-routed</Badge>
          Requests from the public registration form are routed by country. Approving provisions a 30-day trial member —
          or a package admin for Admin requests — into the requested package.
        </div>
        {visible.length > 0 ? (
          <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
        ) : (
          <CardBody>
            <p className="py-10 text-center text-sm text-muted">No registration requests match these filters.</p>
          </CardBody>
        )}
        <PaginationBar
          page={safePage}
          pageCount={pageCount}
          from={(safePage - 1) * REQ_PAGE_SIZE + 1}
          to={Math.min(safePage * REQ_PAGE_SIZE, filtered.length)}
          total={filtered.length}
          label="requests"
          onPage={setPage}
        />
      </Card>
    </section>
  )
}

function PaginationBar({
  page,
  pageCount,
  from,
  to,
  total,
  label,
  onPage,
}: {
  page: number
  pageCount: number
  from: number
  to: number
  total: number
  label: string
  onPage: (page: number) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total} {label}
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          ← Previous
        </Button>
        <span className="text-xs text-muted">Page {page} of {pageCount}</span>
        <Button size="sm" variant="secondary" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>
          Next →
        </Button>
      </div>
    </div>
  )
}

function HealthStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-1 py-1.5">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}

function TeamCard({ flag, name, scope, count, to }: { flag: string; name: string; scope: string; count: number; to: string }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-line bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="text-lg">{flag}</span> {name}
        </span>
        <Badge tone="info">{count} admins</Badge>
      </div>
      <p className="mt-1 text-xs text-muted">{scope} scope</p>
      <p className="mt-3 text-xs font-medium text-primary-600 group-hover:underline">Open team →</p>
    </Link>
  )
}

function CountryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface px-2 py-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}

function ServiceStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-2 py-2">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}
