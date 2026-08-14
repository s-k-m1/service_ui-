import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { UpgradePlans, PlanComparison } from '@/common/components/plans/PlanPicker'
import { loadAccount } from '@/common/utils/kyc'
import { serviceLimitOf, memberLimitOf } from '@/common/utils/plans'
import type { PlanTier } from '@/common/types'

export function Plans() {
  const navigate = useNavigate()
  const account = loadAccount()
  const [upgradedTo, setUpgradedTo] = useState<PlanTier | null>(null)
  const current = (account?.plan ?? 'Free') as PlanTier

  const handleUpgrade = (tier: PlanTier) => {
    if (tier === current) return
    if (!account) return
    const updated = { ...account, plan: tier }
    localStorage.setItem('sewa-direct:account', JSON.stringify(updated))
    setUpgradedTo(tier)
    window.setTimeout(() => navigate('/provider/services'), 900)
  }

  return (
    <div className="px-6 py-10 sm:px-10">
      <div className="text-center">
        <Badge tone="info" className="mx-auto">Plans & pricing</Badge>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
          {current === 'Free' ? 'Simple pricing that grows with you' : 'Upgrade to serve more customers'}
        </h1>
        <p className="mx-auto mt-1 max-w-xl text-sm text-muted">
          More service portals means more bookings. Team members help you deliver them.
          Your current plan is <span className="font-medium text-ink">{current}</span> —
          {serviceLimitOf(current)} portals · {memberLimitOf(current)} members.
        </p>
      </div>

      {upgradedTo ? (
        <Card className="mx-auto mt-6 max-w-lg border-green-300 bg-green-50">
          <CardBody className="text-center">
            <span className="text-3xl">✅</span>
            <p className="mt-2 text-sm font-semibold text-green-800">
              Upgraded to {upgradedTo} — {serviceLimitOf(upgradedTo)} portals unlocked.
            </p>
            <p className="mt-1 text-xs text-green-700">Redirecting to your service portals…</p>
          </CardBody>
        </Card>
      ) : null}

      <div className="mx-auto mt-8 max-w-5xl">
        <UpgradePlans current={current} country={account?.country} onUpgrade={handleUpgrade} />
      </div>

      <div className="mx-auto mt-10 max-w-5xl">
        <PlanComparison />
        <p className="mt-3 text-center text-xs text-muted">
          Demo upgrade: choosing a plan updates your account instantly — no payment required.
        </p>
      </div>
    </div>
  )
}