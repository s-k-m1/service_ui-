import type { PlanTier } from '@/common/types'

export type KycFlowStatus = 'not_started' | 'pending' | 'verified' | 'rejected'

export type AccountRole = 'customer' | 'provider'

export interface KycAddress {
  sameAsTemp?: boolean
  state: string
  district: string
  city: string
  street: string
  ward: string
  landmark?: string
}

export interface KycSubmission {
  id: string
  email: string
  name: string
  country: 'Nepal' | 'India'
  plan: PlanTier
  role: AccountRole
  categoryId?: string
  experienceYears?: string
  city?: string
  dob?: string
  gender?: string
  temporaryAddress?: KycAddress
  permanentAddress?: KycAddress
  docType: string
  docNumber: string
  issueDate: string
  expiry: string
  frontFile: string
  frontSize: number
  backFile: string
  backSize: number
  note: string
  submittedAt: string
  status: 'pending' | 'verified' | 'rejected'
}

export interface UserAccount {
  name: string
  email: string
  phone: string
  country: 'Nepal' | 'India'
  plan: PlanTier
  role: AccountRole
  categoryId?: string
  experienceYears?: string
  city?: string
  createdAt: string
}

const SUBMISSIONS_KEY = 'sewa-direct:kyc-submissions'
const DECISIONS_KEY = 'sewa-direct:kyc-decisions'
const REJECTIONS_KEY = 'sewa-direct:kyc-rejections'
const ACCOUNT_KEY = 'sewa-direct:account'

export function loadKycSubmissions(): KycSubmission[] {
  try {
    return JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) ?? '[]') as KycSubmission[]
  } catch {
    return []
  }
}

export function saveKycSubmission(submission: KycSubmission) {
  const all = loadKycSubmissions().filter((item) => item.id !== submission.id)
  all.unshift(submission)
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(all))
}

export function submissionById(id: string): KycSubmission | undefined {
  return loadKycSubmissions().find((item) => item.id === id)
}

export function latestSubmissionOf(email: string): KycSubmission | undefined {
  return loadKycSubmissions().find((item) => item.email.toLowerCase() === email.toLowerCase())
}

export function decisionOf(id: string): string | undefined {
  try {
    return (JSON.parse(localStorage.getItem(DECISIONS_KEY) ?? '{}') as Record<string, string>)[id]
  } catch {
    return undefined
  }
}

export function rejectionReasonOf(id: string): string | undefined {
  try {
    return (JSON.parse(localStorage.getItem(REJECTIONS_KEY) ?? '{}') as Record<string, string>)[id]
  } catch {
    return undefined
  }
}

export function loadAccount(): UserAccount | null {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? 'null') as UserAccount | null
    return raw ? { ...raw, role: raw.role ?? 'customer' } : null
  } catch {
    return null
  }
}

export function kycStatusOf(email: string): KycFlowStatus {
  const submission = latestSubmissionOf(email)
  if (!submission) return 'not_started'
  const decision = decisionOf(submission.id)
  if (decision === 'verified') return 'verified'
  if (decision === 'rejected') return 'rejected'
  return submission.status
}