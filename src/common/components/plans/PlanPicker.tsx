import { Button } from '@/common/components/ui/Button'
import { PLAN_CATALOG, planPriceLabel } from '@/common/utils/plans'
import type { PlanCatalogItem } from '@/common/utils/plans'
import type { PlanTier } from '@/common/types'
import { cn } from '@/common/utils/cn'

function PlanCard({
  plan,
  country,
  selected,
  onSelect,
  interactive,
  actionLabel,
  onAction,
}: {
  plan: PlanCatalogItem
  country?: string
  selected?: boolean
  onSelect?: (tier: PlanTier) => void
  interactive?: boolean
  actionLabel?: string
  onAction?: (tier: PlanTier) => void
}) {
  const tierName = plan.tier.toLowerCase()
  const toneClasses: Record<string, string> = {
    free: 'from-slate-500 to-slate-600',
    bronze: 'from-amber-500 to-orange-600',
    silver: 'from-slate-400 to-slate-500',
    golden: 'from-amber-400 to-yellow-500',
    platinum: 'from-sky-500 to-cyan-600',
    diamond: 'from-violet-500 to-purple-600',
  }

  return (
    <div
      className={cn(
        'relative flex flex-col rounded-2xl border bg-white p-5 transition-all',
        selected
          ? 'border-primary-500 shadow-lg ring-2 ring-primary-200'
          : 'border-line hover:border-primary-300 hover:shadow-md',
      )}
    >
      {plan.popular ? (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-3 py-0.5 text-[11px] font-semibold text-white shadow">
          MOST POPULAR
        </span>
      ) : null}

      <div className="flex items-center gap-2">
        <span
          className={cn('flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-bold text-white', toneClasses[tierName])}
        >
          {plan.tier.slice(0, 1)}
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">{plan.tier}</p>
          <p className="text-[11px] leading-tight text-muted">{plan.tagline}</p>
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-ink">
        {planPriceLabel(plan, country).split('/')[0]}
        <span className="text-sm font-normal text-muted">/month</span>
      </p>
      <p className="mt-0.5 text-[11px] text-muted">
        {country ? (country === 'India' ? `Also available in Nepal at Rs ${plan.priceNp.toLocaleString()}` : `Also available in India at ₹${plan.priceIn.toLocaleString()}`) : 'per workspace · both markets · cancel anytime'}
      </p>

      <ul className="mt-4 flex-1 space-y-2">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-ink">
            <span className="mt-0.5 text-primary-600">✓</span> {feature}
          </li>
        ))}
      </ul>

      {interactive && onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(plan.tier)}
          className={cn(
            'mt-5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
            selected
              ? 'bg-primary-600 text-white'
              : 'border border-line bg-surface text-ink hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700',
          )}
        >
          {selected ? '✓ Selected' : 'Choose ' + plan.tier}
        </button>
      ) : null}

      {onAction ? (
        <Button
          className="mt-5 w-full"
          size="sm"
          variant={plan.popular ? 'primary' : 'secondary'}
          onClick={() => onAction(plan.tier)}
        >
          {actionLabel ?? 'Choose ' + plan.tier}
        </Button>
      ) : null}
    </div>
  )
}

export function PlanPicker({
  value,
  onChange,
  country,
}: {
  value: PlanTier
  onChange: (tier: PlanTier) => void
  country?: string
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {PLAN_CATALOG.map((plan) => (
        <PlanCard key={plan.tier} plan={plan} country={country} selected={value === plan.tier} onSelect={onChange} interactive />
      ))}
    </div>
  )
}

const comparisonRows: { label: string; get: (plan: PlanCatalogItem) => string }[] = [
  { label: 'Service portals', get: (plan) => String(plan.features[0].split(' ')[0]) },
  { label: 'Team members', get: (plan) => String(plan.features[1].split(' ')[0]) },
  { label: 'Cashback on bookings', get: (plan) => (plan.tier === 'Free' ? '—' : plan.tier === 'Silver' ? '5%' : plan.tier === 'Golden' ? '10%' : plan.tier === 'Platinum' ? '15%' : '20%') },
  { label: 'Priority booking', get: (plan) => (plan.tier === 'Free' ? '—' : '✓') },
  { label: 'KYC priority review', get: (plan) => (plan.tier === 'Free' || plan.tier === 'Bronze' ? '—' : '✓') },
  { label: 'Featured in listings', get: (plan) => (plan.tier === 'Golden' || plan.tier === 'Platinum' || plan.tier === 'Diamond' ? '✓' : '—') },
  { label: 'Same-day dispatch', get: (plan) => (plan.tier === 'Golden' || plan.tier === 'Platinum' || plan.tier === 'Diamond' ? '✓' : '—') },
  { label: 'Homepage featured', get: (plan) => (plan.tier === 'Diamond' ? '✓' : '—') },
  { label: 'Dedicated account manager', get: (plan) => (plan.tier === 'Platinum' || plan.tier === 'Diamond' ? '✓' : '—') },
  { label: '24/7 concierge', get: (plan) => (plan.tier === 'Diamond' ? '✓' : '—') },
]

export function PlanComparison() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line">
            <th className="p-3 text-left text-xs font-semibold text-muted">Compare plans</th>
            {PLAN_CATALOG.map((plan) => (
              <th key={plan.tier} className="p-3 text-center">
                <span className="text-sm font-semibold text-ink">{plan.tier}</span>
                <span className="block text-[11px] font-normal text-muted">
                  ₹{plan.priceIn.toLocaleString()} / Rs {plan.priceNp.toLocaleString()}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparisonRows.map((row, index) => (
            <tr key={row.label} className={index % 2 === 1 ? 'bg-surface/60' : ''}>
              <td className="p-3 text-sm text-ink">{row.label}</td>
              {PLAN_CATALOG.map((plan) => (
                <td key={plan.tier} className="p-3 text-center text-sm">
                  {row.get(plan) === '✓' ? (
                    <span className="text-primary-600">✓</span>
                  ) : row.get(plan) === '—' ? (
                    <span className="text-line">—</span>
                  ) : (
                    <span className="font-medium text-ink">{row.get(plan)}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function PlanSelectSection({
  value,
  onChange,
  country,
  comparison,
}: {
  value: PlanTier
  onChange: (tier: PlanTier) => void
  country?: string
  comparison?: boolean
}) {
  return (
    <div>
      <PlanPicker value={value} onChange={onChange} country={country} />
      {comparison ? (
        <details className="mt-6 group">
          <summary className="cursor-pointer text-sm font-medium text-primary-700 hover:underline">
            Compare all plans →
          </summary>
          <div className="mt-3">
            <PlanComparison />
          </div>
        </details>
      ) : null}
    </div>
  )
}

export function UpgradePlans({
  current,
  country,
  onUpgrade,
}: {
  current: PlanTier
  country?: string
  onUpgrade: (tier: PlanTier) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {PLAN_CATALOG.map((plan) => (
        <PlanCard
          key={plan.tier}
          plan={plan}
          country={country}
          selected={plan.tier === current}
          actionLabel={plan.tier === current ? 'Current plan' : `Upgrade to ${plan.tier}`}
          onAction={plan.tier === current ? undefined : onUpgrade}
        />
      ))}
    </div>
  )
}
