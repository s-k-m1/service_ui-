import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { loadAccount } from '@/common/utils/kyc'
import {
  MILESTONES,
  claimCoupon,
  couponProgressOf,
  drawGift,
  loadCustomerBookings,
} from '@/common/utils/billing'
import type { DrawResult } from '@/common/utils/billing'
import { cn } from '@/common/utils/cn'

export function Rewards() {
  const account = loadAccount()
  const [refresh, setRefresh] = useState(0)
  const [copyCode, setCopyCode] = useState<string | null>(null)
  const [prize, setPrize] = useState<DrawResult | null>(null)
  const [drawing, setDrawing] = useState(false)

  const customer = account?.name ?? 'Priya Sharma'
  const items = useMemo(() => loadCustomerBookings(customer), [customer, refresh])
  const { coupons, draws, completed, next, pendingClaims } = useMemo(
    () => couponProgressOf(customer, items),
    [customer, items, refresh],
  )

  const points = completed * 10
  const progress = next ? Math.min(100, Math.round((completed / next.at) * 100)) : 100

  const handleClaim = (couponId: string) => {
    claimCoupon(couponId)
    setRefresh((prev) => prev + 1)
  }

  const handleDraw = () => {
    if (completed < 15 || drawing) return
    setDrawing(true)
    window.setTimeout(() => {
      setPrize(drawGift())
      setDrawing(false)
      setRefresh((prev) => prev + 1)
    }, 900)
  }

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopyCode(code)
      window.setTimeout(() => setCopyCode(null), 1200)
    } catch {
      setCopyCode(code)
    }
  }

  return (
    <div className="px-6 py-10 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Rewards & coupons</h1>
          <p className="mt-1 text-sm text-muted">
            Complete services to unlock coupons, gifts and lucky draws — the more you book, the more you win.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="info">{points} points</Badge>
          <Badge tone="success">{completed} services</Badge>
        </div>
      </div>

      <Card className="mt-5">
        <CardBody>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">
                {next
                  ? `${next.at - completed} more service${next.at - completed === 1 ? '' : 's'} to unlock: ${next.title.split(' ').slice(1).join(' ')}`
                  : 'All milestones unlocked — keep collecting rewards!'}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {points} reward points earned · every paid & completed booking counts
              </p>
            </div>
            <div className="h-2 w-48 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-primary-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-base font-semibold text-ink">Your coupons</h2>
          {pendingClaims.length > 0 ? (
            <Card className="border-amber-300 bg-amber-50">
              <CardBody>
                <p className="text-sm font-semibold text-amber-800">🎁 New rewards to claim!</p>
                <div className="mt-3 space-y-2">
                  {pendingClaims.map((coupon) => (
                    <div key={coupon.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3">
                      <div>
                        <p className="text-sm font-medium text-ink">{coupon.title}</p>
                        <p className="text-[11px] text-muted">Code: <span className="font-mono font-semibold text-primary-700">{coupon.code}</span></p>
                      </div>
                      <Button size="sm" onClick={() => handleClaim(coupon.id)}>Claim</Button>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          ) : null}

          {coupons.filter((coupon) => coupon.status === 'active').length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {coupons
                .filter((coupon) => coupon.status === 'active')
                .map((coupon) => (
                  <Card key={coupon.id}>
                    <CardBody>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">{coupon.title}</p>
                        <Badge tone="success">Active</Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-muted">Earned {coupon.wonAt} · via {coupon.source === 'milestone' ? 'milestone' : 'lucky draw'}</p>
                      <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2">
                        <span className="font-mono text-xs font-semibold text-ink">{coupon.code}</span>
                        <Button size="sm" variant="secondary" onClick={() => copy(coupon.code)}>
                          {copyCode === coupon.code ? 'Copied ✓' : 'Copy'}
                        </Button>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted">
                        Apply this code on your next booking bill for the discount.
                      </p>
                    </CardBody>
                  </Card>
                ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No active coupons yet — complete services to earn your first one.</p>
          )}

          <h2 className="mt-2 text-base font-semibold text-ink">Milestones</h2>
          <Card>
            <CardBody className="space-y-1">
              {MILESTONES.map((milestone) => {
                const reached = completed >= milestone.at
                const owned = coupons.some((coupon) => coupon.id === `milestone-${milestone.at}`)
                return (
                  <div key={milestone.at} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full text-sm',
                          reached ? 'bg-primary-600 text-white' : 'bg-line text-muted',
                        )}
                      >
                        {reached ? '✓' : milestone.at}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-ink">{milestone.title}</p>
                        <p className="text-xs text-muted">Reward: {milestone.reward.title}</p>
                      </div>
                    </div>
                    <Badge tone={owned ? 'success' : reached ? 'warning' : 'neutral'}>
                      {owned ? 'Earned' : reached ? 'Claim it' : `${milestone.at - completed} to go`}
                    </Badge>
                  </div>
                )
              })}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className={cn('border-dashed', completed >= 15 ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50' : '')}>
            <CardBody className="text-center">
              <span className="text-4xl">🎰</span>
              <h2 className="mt-3 text-base font-semibold text-ink">Lucky draw</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Completed {completed} of 15 services. At 15+ services, spin the wheel and win gifts: discount coupons,
                cashback vouchers and free services.
              </p>
              <Button className="mt-4" disabled={completed < 15 || drawing} onClick={handleDraw}>
                {drawing ? 'Spinning…' : completed >= 15 ? '🎁 Draw now' : `Unlocks at 15 services`}
              </Button>
              {prize ? (
                <div className="mt-4 rounded-xl bg-white p-3">
                  <p className="text-sm font-semibold text-ink">You won: {prize.prize}!</p>
                  <p className="mt-1 font-mono text-xs font-semibold text-primary-700">{prize.code}</p>
                </div>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h2 className="text-base font-semibold text-ink">Gift history</h2>
              {draws.length > 0 ? (
                <div className="mt-2 divide-y divide-line">
                  {draws.map((draw) => (
                    <div key={draw.id} className="flex items-center justify-between gap-2 py-2">
                      <div>
                        <p className="text-sm text-ink">{draw.prize}</p>
                        <p className="text-[11px] text-muted">{draw.wonAt}</p>
                      </div>
                      <Badge tone="success">Won</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-muted">No gifts won yet — spin the lucky draw above.</p>
              )}
              <Link to="/user/bookings" className="mt-3 inline-block text-xs font-medium text-primary-700 hover:underline">
                View bookings & bills →
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}