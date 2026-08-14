export type PricingType = 'fixed' | 'hourly' | 'daily' | 'per_unit' | 'quote' | 'emergency'

export interface ServiceCategory {
  id: string
  name: string
  icon: string
  services: number
  providers: number
  status: 'active' | 'disabled'
}

export interface CountryPrice {
  basePrice: number
  currency: 'NPR' | 'INR'
  status: 'active' | 'disabled'
}

export interface ServiceItem {
  id: string
  categoryId: string
  slug: string
  name: string
  description: string
  color: string
  pricingTypes: PricingType[]
  basePrice: number
  perCountry: Record<'np' | 'in', CountryPrice>
  providers: number
  jobs: number
  revenue: number
  rating: number
  cityPricing: boolean
  status: 'active' | 'disabled'
}

export type ServiceTxnType = 'booking_payment' | 'commission' | 'payout' | 'refund' | 'subscription'

export interface ServiceFinanceRow {
  id: string
  ref: string
  date: string
  type: ServiceTxnType
  description: string
  account: string
  amount: number
  status: 'success' | 'pending' | 'failed'
}

export interface ServiceFinanceSummary {
  revenue: number
  commission: number
  payout: number
  refunds: number
  avgTicket: number
}
