import { Link } from 'react-router-dom'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { serviceCategories, services } from '@/superadmin/data/services'
import { providers } from '@/superadmin/data/people'
import { loadAccount, kycStatusOf } from '@/common/utils/kyc'

export function Home() {
  const totalProviders = providers.filter((provider) => provider.status === 'active').length
  const totalJobs = services.reduce((sum, service) => sum + service.jobs, 0)
  const account = loadAccount()
  const kycStatus = account ? kycStatusOf(account.email) : 'not_started'
  const kycPending = kycStatus === 'not_started' || kycStatus === 'rejected'
  const onFreePlan = account?.plan === 'Free'

  return (
    <div>
      {onFreePlan ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary-200 bg-gradient-to-r from-primary-50 to-primary-100 px-6 py-3 sm:px-10">
          <p className="text-sm text-primary-800">
            <span className="font-semibold">You're on the Free tier.</span> Subscribe to unlock cashback, priority
            booking, same-day dispatch and exclusive coupons.
          </p>
          <Link to="/user/plans">
            <Button size="sm">View plans & subscribe</Button>
          </Link>
        </div>
      ) : null}
      {kycPending ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 px-6 py-3 sm:px-10">
          <p className="text-sm text-amber-800">
            <span className="font-semibold">Action needed:</span> KYC is{' '}
            {kycStatus === 'rejected' ? 'rejected' : 'not completed'} — your {account?.plan} plan benefits stay frozen
            until you verify your identity.
          </p>
          <Link to="/user/kyc">
            <Button size="sm" variant="secondary">
              {kycStatus === 'rejected' ? 'Resubmit documents' : 'Complete KYC'}
            </Button>
          </Link>
        </div>
      ) : kycStatus === 'verified' ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 px-6 py-3 sm:px-10">
          <p className="text-sm text-emerald-800">
            <span className="font-semibold">KYC verified ✓</span> — your {account?.plan} plan benefits are fully
            unlocked.
          </p>
          <Badge tone="success">Verified</Badge>
        </div>
      ) : null}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 px-6 py-14 text-white sm:px-10">
        <p className="text-sm font-medium text-primary-100">Local Service Marketplace</p>
        <h1 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Book trusted professionals in minutes
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-primary-100">
          Plumbers, electricians, cleaners, movers and more — verified providers, transparent pricing and
          instant confirmation.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <div><span className="text-2xl font-semibold">{(totalProviders / 100).toFixed(1)}k+</span><p className="text-primary-100">verified providers</p></div>
          <div className="h-8 w-px bg-primary-400/40" />
          <div><span className="text-2xl font-semibold">{totalJobs.toLocaleString()}+</span><p className="text-primary-100">jobs completed</p></div>
          <div className="h-8 w-px bg-primary-400/40" />
          <div><span className="text-2xl font-semibold">{services.length}</span><p className="text-primary-100">service categories</p></div>
        </div>
      </section>

      <section className="px-6 pt-8 sm:px-10">
        <Link
          to="/user/rewards"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-amber-300 bg-amber-50 px-4 py-3 transition-colors hover:border-amber-400"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-lg">🎁</span>
            <div>
              <p className="text-sm font-semibold text-amber-800">Earn rewards with every service</p>
              <p className="text-xs text-amber-700">
                Coupons, free-service gifts and lucky draws unlock as you complete bookings.
              </p>
            </div>
          </div>
          <span className="text-sm font-medium text-amber-800">View rewards →</span>
        </Link>
      </section>

      <section className="px-6 py-8 sm:px-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Browse by category</h2>
          <Link to="/user/services" className="text-sm font-medium text-primary-600 hover:underline">View all services →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {serviceCategories.map((category) => (
            <Link
              key={category.id}
              to="/user/services"
              className="rounded-2xl border border-line bg-white p-4 transition-colors hover:border-primary-300"
            >
              <span className="text-2xl">{category.icon}</span>
              <p className="mt-2 text-sm font-semibold text-ink">{category.name}</p>
              <p className="text-xs text-muted">{category.services} services · {category.providers} providers</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-6 pb-10 sm:px-10">
        <h2 className="mb-4 text-lg font-semibold text-ink">How it works</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ['1', 'Choose a service', 'Browse verified providers near you with upfront pricing.'],
            ['2', 'Book instantly', 'Get immediate confirmation, or request a quote for big jobs.'],
            ['3', 'Relax', 'The provider arrives on time. Pay securely and rate the service.'],
          ].map(([step, title, body]) => (
            <div key={step} className="rounded-2xl border border-line bg-white p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-600">{step}</span>
              <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}