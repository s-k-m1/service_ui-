import { useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Badge } from '@/common/components/ui/Badge'
import { serviceCategories, services } from '@/superadmin/data/services'
import { providers } from '@/superadmin/data/people'
import { loadAccount } from '@/common/utils/kyc'
import { saveCustomerBooking } from '@/common/utils/billing'
import { formatMoney } from '@/common/utils/format'
import type { Booking } from '@/common/types'

function currencyOf(country?: string): 'INR' | 'NPR' {
  return country === 'India' ? 'INR' : 'NPR'
}

export function Services() {
  const navigate = useNavigate()
  const account = loadAccount()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [booked, setBooked] = useState<string | null>(null)

  const visible = useMemo(() => {
    return services.filter((service) => {
      const matchesCategory = category === 'all' || service.categoryId === category
      const matchesQuery = query === '' || service.name.toLowerCase().includes(query.toLowerCase()) || service.description.toLowerCase().includes(query.toLowerCase())
      return matchesCategory && matchesQuery
    })
  }, [query, category])

  const book = (serviceName: string, categoryName: string, basePrice: number) => {
    const country = account?.country ?? 'India'
    const pool = providers.filter((provider) => provider.country === country && provider.category === categoryName && provider.status === 'active')
    const provider = pool[Math.floor(Math.random() * pool.length)]
    const booking: Booking = {
      id: `bk-${Date.now().toString().slice(-6)}`,
      customer: account?.name ?? 'Priya Sharma',
      provider: provider?.name ?? 'Verified pro — matching',
      service: serviceName,
      category: categoryName,
      city: account?.city || (country === 'India' ? 'New Delhi' : 'Kathmandu'),
      country,
      type: 'instant',
      status: 'paid',
      amount: basePrice,
      scheduledAt: 'Today',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    saveCustomerBooking(booking)
    setBooked(booking.id)
    window.setTimeout(() => navigate('/user/bookings'), 700)
  }

  return (
    <div className="px-6 py-8 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">All services</h1>
      <p className="mt-1 text-sm text-muted">
        Book instantly — every booking generates a proper bill and counts toward your rewards.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search services…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <Select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          options={[
            { value: 'all', label: 'All categories' },
            ...serviceCategories.map((cat) => ({ value: cat.id, label: cat.name })),
          ]}
        />
      </div>

      {booked ? (
        <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          <span className="font-semibold">Booking {booked} confirmed!</span> Redirecting to your bookings where the bill
          is ready…
        </p>
      ) : null}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((service) => {
          const categoryName = serviceCategories.find((cat) => cat.id === service.categoryId)?.name ?? service.categoryId
          const currency = currencyOf(account?.country)
          const price = currency === 'INR' ? service.perCountry.in.basePrice : service.perCountry.np.basePrice
          return (
            <div key={service.id} className="rounded-2xl border border-line bg-white p-4 transition-colors hover:border-primary-300">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{service.name}</p>
                  <p className="text-xs text-muted">{categoryName}</p>
                </div>
                <Badge tone={service.status === 'active' ? 'success' : 'neutral'}>{service.status}</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{service.description}</p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <div>
                  <p className="text-sm font-semibold text-ink">from {formatMoney(price, currency)}</p>
                  <p className="text-[11px] text-muted">{service.pricingTypes.join(' · ')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-ink">{service.rating}★</p>
                  <p className="text-[11px] text-muted">{service.jobs} jobs</p>
                </div>
              </div>
              <button
                className="mt-3 w-full rounded-xl bg-primary-600 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
                onClick={() => book(service.name, categoryName, price)}
              >
                Book now — instant bill
              </button>
            </div>
          )
        })}
      </div>

      {!account ? (
        <p className="mt-4 text-sm text-muted">
          <Link to="/register" className="font-medium text-primary-700 hover:underline">Create an account</Link> to
          book services and collect rewards.
        </p>
      ) : null}
    </div>
  )
}