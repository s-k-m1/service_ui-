import type { PlanTier } from './index'

export type ComplaintType = 'poor_service' | 'no_show' | 'overcharging' | 'damage' | 'fraud'
export type ComplaintStatus = 'open' | 'internal' | 'escalated' | 'admin' | 'arbitration' | 'resolved'

export interface Complaint {
  id: string
  ref: string
  customer: string
  provider: string
  type: ComplaintType
  status: ComplaintStatus
  priority: 'low' | 'medium' | 'high' | 'urgent'
  raised: string
  country?: 'Nepal' | 'India'
}

export type TicketStatus = 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed'

export interface Ticket {
  id: string
  subject: string
  requester: string
  category: string
  status: TicketStatus
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignee: string
  updated: string
  country?: 'Nepal' | 'India'
}

export interface Review {
  id: string
  customer: string
  provider: string
  service: string
  quality: number
  professionalism: number
  timeliness: number
  communication: number
  value: number
  comment: string
  date: string
  country?: 'Nepal' | 'India'
}

export interface Organization {
  id: string
  name: string
  type: string
  country: string
  branches: number
  staff: number
  plan: PlanTier
  status: 'active' | 'suspended'
  since: string
}

export interface Contract {
  id: string
  org: string
  service: string
  branch: string
  frequency: string
  start: string
  end: string
  amount: number
  status: 'active' | 'draft' | 'expired' | 'terminated'
}

export interface KycReview {
  id: string
  provider: string
  country: string
  docType: string
  submitted: string
  age: number
  status: 'pending' | 'under_review' | 'verified' | 'rejected'
}

export interface AuditEntry {
  id: string
  timestamp: string
  actor: string
  role: string
  action: string
  resource: string
  scope: string
  ip: string
  result: 'success' | 'denied'
}
