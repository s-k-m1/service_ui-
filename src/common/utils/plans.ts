import type { PlanTier } from '@/common/types'
import { formatNumber } from '@/common/utils/format'

export interface PlanLimit {
  services: number
  members: number
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimit> = {
  Free: { services: 1, members: 1 },
  Bronze: { services: 3, members: 3 },
  Silver: { services: 5, members: 5 },
  Golden: { services: 8, members: 8 },
  Platinum: { services: 12, members: 15 },
  Diamond: { services: 20, members: 30 },
}

export function serviceLimitOf(plan: PlanTier | string | undefined): number {
  return PLAN_LIMITS[(plan as PlanTier) ?? 'Free']?.services ?? PLAN_LIMITS.Free.services
}

export function memberLimitOf(plan: PlanTier | string | undefined): number {
  return PLAN_LIMITS[(plan as PlanTier) ?? 'Free']?.members ?? PLAN_LIMITS.Free.members
}

export interface PlanCatalogItem {
  tier: PlanTier
  priceIn: number
  priceNp: number
  tagline: string
  features: string[]
  popular?: boolean
}

export const PLAN_CATALOG: PlanCatalogItem[] = [
  {
    tier: 'Free',
    priceIn: 0,
    priceNp: 0,
    tagline: 'One service portal. Try Sewa Direct.',
    features: ['1 service portal', '1 team member', 'Browse & book services', 'Standard listing visibility', 'Email support'],
  },
  {
    tier: 'Bronze',
    priceIn: 699,
    priceNp: 1499,
    tagline: 'For growing homes and small teams.',
    features: ['3 service portals', '3 team members', 'Everything in Free', 'Priority booking', '2 free annual checkups'],
  },
  {
    tier: 'Silver',
    priceIn: 1499,
    priceNp: 2999,
    tagline: 'More coverage, better economics.',
    features: ['5 service portals', '5 team members', 'Everything in Bronze', '5% cashback on bookings', 'KYC priority review', 'Dedicated support line'],
  },
  {
    tier: 'Golden',
    priceIn: 2999,
    priceNp: 5999,
    popular: true,
    tagline: 'The sweet spot for busy households.',
    features: ['8 service portals', '8 team members', 'Everything in Silver', '10% cashback', 'Featured in listings', 'Same-day priority dispatch'],
  },
  {
    tier: 'Platinum',
    priceIn: 5999,
    priceNp: 11999,
    tagline: 'For serious operators.',
    features: ['12 service portals', '15 team members', 'Everything in Golden', '15% cashback', 'Top visibility in search', 'Dedicated account manager'],
  },
  {
    tier: 'Diamond',
    priceIn: 9999,
    priceNp: 19999,
    tagline: 'Enterprise-grade everything.',
    features: ['20 service portals', '30 team members', 'Everything in Platinum', '20% cashback', 'Homepage featured', 'SLA guarantees & campaigns'],
  },
]

export function planOf(tier: PlanTier | string | undefined): PlanCatalogItem {
  return PLAN_CATALOG.find((plan) => plan.tier === tier) ?? PLAN_CATALOG[0]
}

export function planPrice(plan: PlanCatalogItem, country?: string): string {
  if (country === 'India') return `₹${formatNumber(plan.priceIn)}`
  if (country === 'Nepal') return `Rs ${formatNumber(plan.priceNp)}`
  return `₹${formatNumber(plan.priceIn)} · Rs ${formatNumber(plan.priceNp)}`
}

export function planPriceLabel(plan: PlanCatalogItem, country?: string): string {
  if (country === 'India') return `₹${formatNumber(plan.priceIn)}/month`
  if (country === 'Nepal') return `Rs ${formatNumber(plan.priceNp)}/month`
  return `₹${formatNumber(plan.priceIn)} / Rs ${formatNumber(plan.priceNp)} /month`
}