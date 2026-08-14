import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Avatar } from '@/common/components/ui/Avatar'
import { KycStatusBanner } from '@/common/components/profile/ProfileView'
import { serviceCategories, services } from '@/superadmin/data/services'
import { bookings } from '@/superadmin/data/bookings'
import { plans } from '@/superadmin/data/finance'
import { loadAccount, kycStatusOf } from '@/common/utils/kyc'
import { formatMoney } from '@/common/utils/format'
import { bookingStatusTone, humanize } from '@/common/utils/status'

export function Home() {
  const account = loadAccount()
  const status = account ? kycStatusOf(account.email) : 'not_started'
  const verified = status === 'verified'
  const category = account?.categoryId ? serviceCategories.find((item) => item.id === account.categoryId) : undefined
  const categoryLabel = category?.name ?? ''
  const plan = plans.find((item) => item.name.toLowerCase() === (account?.plan ?? '').toLowerCase())

  const jobs = bookings.filter((booking) => booking.category === categoryLabel && booking.status !== 'cancelled')
  const gross = jobs.reduce((sum, booking) => sum + booking.amount, 0)
  const commission = plan ? (gross * plan.commissionRate) / 100 : 0
  const net = gross - commission
  const currency = account?.country === 'India' ? 'INR' : 'NPR'
  const pendingRequests = jobs.filter((booking) =>
    ['requested', 'matching', 'accepted', 'on_way', 'started'].includes(booking.status),
  ).length

  if (!account) {
    return (
      <div className="px-6 py-12 sm:px-10">
        <Card className="mx-auto max-w-lg">
          <CardBody className="text-center">
            <span className="text-4xl">🛠️</span>
            <h2 className="mt-3 text-lg font-semibold text-ink">No provider account found</h2>
            <p className="mt-1 text-sm text-muted">Register as a service provider to manage bookings and earnings.</p>
            <Link to="/register" className="mt-5 inline-block">
              <Button>Register as provider</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-6 py-10 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={account.name} size="lg" />
          <div>
            <h1 className="text-xl font-semibold text-ink">Welcome back, {account.name.split(' ')[0]} 👋</h1>
            <p className="text-sm text-muted">
              {verified ? 'Your services are live — here is what is happening today.' : 'Complete your KYC to unlock your services.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={verified ? 'success' : 'warning'}>{verified ? 'Verified provider' : 'Not yet verified'}</Badge>
          <Badge tone="info">{account.plan} plan</Badge>
        </div>
      </div>

      {!verified ? <KycStatusBanner kycUrl="/provider/kyc" workspace="provider" className="mt-5" /> : null}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardBody>
            <p className="text-xs text-muted">Jobs completed</p>
            <p className="mt-1 text-2xl font-semibold text-ink">{jobs.length || '—'}</p>
            <p className="mt-1 text-[11px] text-muted">{categoryLabel ? `in ${categoryLabel}` : 'across categories'}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-muted">Active requests</p>
            <p className="mt-1 text-2xl font-semibold text-ink">{verified ? pendingRequests : 'Locked'}</p>
            <p className="mt-1 text-[11px] text-muted">awaiting your action</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-muted">Net earnings</p>
            <p className="mt-1 text-2xl font-semibold text-ink">{verified ? formatMoney(net, currency) : '—'}</p>
            <p className="mt-1 text-[11px] text-muted">after {plan ? `${plan.commissionRate}%` : ''} platform fee</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-muted">Rating</p>
            <p className="mt-1 text-2xl font-semibold text-ink">⭐ 4.6</p>
            <p className="mt-1 text-[11px] text-muted">from customer reviews</p>
          </CardBody>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardBody>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">Service requests</h2>
              <Link to="/provider/bookings" className="text-xs font-medium text-primary-600 hover:underline">View all</Link>
            </div>
            <div className="mt-4 divide-y divide-line">
              {jobs.slice(0, 4).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{booking.service}</p>
                    <p className="text-xs text-muted">{booking.customer} · {booking.city} · {formatMoney(booking.amount, currency)}</p>
                  </div>
                  <Badge tone={bookingStatusTone[booking.status]}>{humanize(booking.status)}</Badge>
                </div>
              ))}
              {jobs.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">
                  No service requests yet — requests for {categoryLabel || 'your category'} will appear here.
                </p>
              ) : null}
            </div>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardBody>
              <h2 className="text-base font-semibold text-ink">Service profile</h2>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Category</span>
                  <span className="font-medium text-ink">{category ? `${category.icon} ${category.name}` : '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Experience</span>
                  <span className="font-medium text-ink">{account.experienceYears ? `${account.experienceYears} years` : '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Service area</span>
                  <span className="font-medium text-ink">{account.city || '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Plan</span>
                  <span className="font-medium text-ink">{account.plan}</span>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h2 className="text-base font-semibold text-ink">Your services</h2>
              <p className="mt-1 text-xs text-muted">Services in your primary category, ready to be booked.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(category ? services.filter((item) => item.categoryId === category.id) : []).slice(0, 5).map((item) => (
                  <span key={item.id} className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink">
                    {item.name}
                  </span>
                ))}
                {category ? null : <span className="text-xs text-muted">Pick a category during KYC to see your services.</span>}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}