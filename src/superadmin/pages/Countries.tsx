import { href } from '@/superadmin/config/paths'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { StatCard } from '@/common/components/ui/StatCard'
import { Badge } from '@/common/components/ui/Badge'
import { countryDashboards } from '@/superadmin/data/countries'
import { bookingsOfCountry, providersOfCountry } from '@/superadmin/data/countries'
import { formatCurrencyWith } from '@/common/utils/format'
import type { CountryDashboard, Metric } from '@/common/types'

export function Countries() {
  const dashboards = Object.values(countryDashboards)
  const providers = dashboards.reduce((sum, c) => sum + providersOfCountry(c.name).length, 0)
  const bookings = dashboards.reduce((sum, c) => sum + bookingsOfCountry(c.name).length, 0)

  const metrics: Metric[] = [
    { key: 'countries', label: 'Countries Live', value: dashboards.length, delta: 0, trend: 'up', format: 'number' },
    { key: 'providers', label: 'Providers (Sample)', value: providers, delta: 6.5, trend: 'up', format: 'number' },
    { key: 'bookings', label: 'Bookings (Sample)', value: bookings, delta: 9.2, trend: 'up', format: 'number' },
    { key: 'admins', label: 'Country Admins', value: 2, delta: 0, trend: 'up', format: 'number' },
  ]

  return (
    <div>
      <PageHeader
        title="Country Dashboards"
        description="Super Admin Mr. SKM's global view — Nepal and India are fully isolated, each with its own currency, admins and users."
        actions={<Badge tone="info">Managed by Mr. SKM</Badge>}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {dashboards.map((country) => (
          <CountryCard key={country.code} country={country} />
        ))}
      </section>
    </div>
  )
}

function CountryCard({ country }: { country: CountryDashboard }) {
  const totalRevenue = country.metrics[0].value

  return (
    <Link
      to={href(`/countries/${country.code}`)}
      className="group relative overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className="h-1.5 w-full"
        style={{ background: country.code === 'np' ? '#dc143c' : '#ff9933' }}
      />
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{country.flag}</span>
            <div>
              <h3 className="text-lg font-semibold text-ink">{country.name}</h3>
              <p className="text-xs text-muted">Country Admin: {country.countryAdmin}</p>
              <p className="text-[11px] text-muted">Super Admin: Mr. SKM</p>
            </div>
          </div>
          <Badge tone="success">Live</Badge>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <CountryStat label="Revenue" value={formatCurrencyWith(totalRevenue, country.symbol)} />
          <CountryStat label="Bookings" value={String(country.metrics[1].value)} />
          <CountryStat label="Providers" value={String(country.metrics[2].value)} />
          <CountryStat label="Subscribers" value={String(country.metrics[3].value)} />
        </dl>

        <p className="mt-4 flex items-center justify-between text-sm font-medium text-primary-600">
          Open {country.name} dashboard
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </p>
      </div>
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