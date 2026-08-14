import type { PlanTier } from './index'

export type KycStatus = 'pending' | 'under_review' | 'verified' | 'rejected' | 'suspended' | 'expired'

export type CustomerSegment = 'New' | 'Active' | 'High-Value' | 'Inactive'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  city: string
  country: string
  segment: CustomerSegment
  bookings: number
  spent: number
  joined: string
  status: 'active' | 'inactive'
}

export interface CitizenshipDoc {
  number: string
  type: 'Citizenship' | 'Aadhaar' | 'PAN'
  issuedIn: string
  validUntil: string
}

export interface Provider {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  country: string
  category: string
  skills: string[]
  gender: string
  dob: string
  occupation: string
  experience: string
  rating: number
  reviews: number
  jobs: number
  kyc: KycStatus
  plan: PlanTier
  commissionRate: number
  wallet: number
  status: 'active' | 'suspended'
  joined: string
  verifiedSince: string
  citizenship: CitizenshipDoc
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  scope: string
  status: 'active' | 'suspended' | 'invited'
  twoFa: boolean
  lastLogin: string
  countryCode?: 'np' | 'in'
  stateCode?: string
  packageName?: PlanTier
}
