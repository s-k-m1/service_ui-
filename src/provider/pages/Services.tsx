import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { serviceCategories, services } from '@/superadmin/data/services'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { loadAccount, kycStatusOf } from '@/common/utils/kyc'
import { serviceLimitOf, memberLimitOf } from '@/common/utils/plans'
import { cn } from '@/common/utils/cn'

export function Services() {
  const account = loadAccount()
  const verified = account ? kycStatusOf(account.email) === 'verified' : false
  const plan = account?.plan ?? 'Free'
  const limit = serviceLimitOf(plan)
  const members = memberLimitOf(plan)
  const primaryId = account?.categoryId

  const [enrolled, setEnrolled] = useLocalStorage<string[]>('sewa-direct:provider-categories', [
    ...(primaryId ? [primaryId] : []),
  ])

  const atLimit = enrolled.length >= limit

  const toggle = (categoryId: string) => {
    if (enrolled.includes(categoryId)) {
      if (categoryId === primaryId) return
      setEnrolled((prev) => prev.filter((id) => id !== categoryId))
      return
    }
    if (atLimit) return
    setEnrolled((prev) => [...prev, categoryId])
  }

  return (
    <div className="px-6 py-10 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">My service portals</h1>
          <p className="mt-1 text-sm text-muted">
            {verified
              ? 'Enroll categories you want to serve — your plan caps how many portals you can run.'
              : 'Portals unlock after KYC verification — complete verification to start enrolling.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="info">Plan: {plan}</Badge>
          <Link to="/provider/plans">
            <Button size="sm" variant="secondary">Plans & pricing</Button>
          </Link>
        </div>
      </div>

      <Card className="mt-5">
        <CardBody>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">
                {enrolled.length} of {limit} service portals used
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Team seats: {members} members included · upgrade to enroll more portals
              </p>
            </div>
            <div className="h-2 w-48 overflow-hidden rounded-full bg-line">
              <div
                className={cn('h-full rounded-full transition-all', atLimit ? 'bg-amber-500' : 'bg-primary-600')}
                style={{ width: `${Math.min(100, (enrolled.length / limit) * 100)}%` }}
              />
            </div>
          </div>
          <p className="mt-3 rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {plan === 'Free'
              ? 'Free plan includes one service portal (e.g. only cleaning). Upgrade to Bronze or higher to enroll up to 3, 5, 8, 12 or 20 portals.'
              : `${plan} includes ${limit} service portals and ${members} team members — every portal gets its own booking feed and earnings view.`}
          </p>
        </CardBody>
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {serviceCategories.map((category) => {
          const categoryServices = services.filter((item) => item.categoryId === category.id)
          const isEnrolled = enrolled.includes(category.id)
          const isPrimary = category.id === primaryId
          return (
            <Card key={category.id} className={cn('transition-all', isEnrolled && 'border-primary-400 ring-2 ring-primary-100')}>
              <CardBody>
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{category.icon}</span>
                  {isEnrolled ? (
                    <Badge tone="success">{isPrimary ? 'Primary ✓' : 'Enrolled ✓'}</Badge>
                  ) : atLimit ? (
                    <Badge tone="neutral">Limit reached</Badge>
                  ) : (
                    <Badge tone="neutral">Not enrolled</Badge>
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">{category.name}</p>
                <p className="mt-1 text-xs text-muted">{categoryServices.length} services · {category.providers} providers in market</p>

                {verified ? (
                  <div className="mt-4">
                    {isEnrolled ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-full"
                        disabled={isPrimary}
                        onClick={() => toggle(category.id)}
                      >
                        {isPrimary ? 'Primary portal (fixed)' : 'Unenroll'}
                      </Button>
                    ) : atLimit ? (
                      <Link to="/provider/plans" className="block">
                        <Button size="sm" variant="warning" className="w-full">Upgrade to enroll ↑</Button>
                      </Link>
                    ) : (
                      <Button size="sm" className="w-full" onClick={() => toggle(category.id)}>
                        Enroll portal
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 rounded-lg bg-red-50 px-2.5 py-2 text-[11px] text-red-700">
                    🔒 KYC unlocks {category.name.toLowerCase()} requests
                  </div>
                )}
              </CardBody>
            </Card>
          )
        })}
      </div>

      {!verified ? (
        <div className="mt-5">
          <Link to="/provider/kyc">
            <Button>Complete KYC to unlock services</Button>
          </Link>
        </div>
      ) : null}
    </div>
  )
}