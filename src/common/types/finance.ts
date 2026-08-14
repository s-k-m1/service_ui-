import type { PlanTier } from './index'

export type BillingCycle = 'monthly' | 'quarterly' | 'half_yearly' | 'annually'

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'grace' | 'trial' | 'suspended'

export interface Plan {
  id: string
  name: PlanTier
  priceMonthly: number
  commissionRate: number
  teamSize: number
  cities: number
  visibility: number
  features: string[]
  color: string
  popular?: boolean
}

export interface Subscription {
  id: string
  provider: string
  plan: PlanTier
  cycle: BillingCycle
  status: SubscriptionStatus
  amount: number
  started: string
  nextBilling: string
  expiresAt?: string
  graceUntil?: string
}

export type TxnType = 'subscription' | 'booking_payment' | 'commission' | 'refund' | 'withdrawal' | 'payout'

export interface Transaction {
  id: string
  ref: string
  date: string
  type: TxnType
  description: string
  account: string
  amount: number
  status: 'success' | 'pending' | 'failed'
  country?: 'Nepal' | 'India' | 'Global'
}

export type MemberType = 'Customer' | 'Provider' | 'Business'

export interface PackageMember {
  id: string
  name: string
  type: MemberType
  place: string
  package: PlanTier
  status: SubscriptionStatus
  joined: string
  startedAt: string
  expiresAt: string
  graceUntil: string
  lastPaymentAt: string
  autoRenew: boolean
  nextBilling: string
  amount: number
  bookings: number
  spend: number
  autoWarning: boolean
}

export interface PackageAdmin {
  id: string
  name: string
  email: string
  package: PlanTier
  place: string
  permissions: string[]
  status: 'active' | 'suspended'
  lastActive: string
}
