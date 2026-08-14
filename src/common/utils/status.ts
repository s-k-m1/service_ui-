import type { BadgeTone } from '@/common/types'
import type { BookingStatus } from '@/common/types/marketplace'
import type { SubscriptionStatus } from '@/common/types/finance'
import type { ComplaintStatus, TicketStatus } from '@/common/types/ops'
import type { KycStatus } from '@/common/types/people'

export function humanize(value: string): string {
  return value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const bookingStatusTone: Record<BookingStatus, BadgeTone> = {
  requested: 'neutral',
  matching: 'info',
  accepted: 'info',
  on_way: 'info',
  arrived: 'info',
  started: 'info',
  completed: 'success',
  confirmed: 'success',
  paid: 'success',
  reviewed: 'success',
  cancelled: 'danger',
}

export const subscriptionStatusTone: Record<SubscriptionStatus, BadgeTone> = {
  active: 'success',
  trial: 'info',
  grace: 'warning',
  expired: 'neutral',
  cancelled: 'danger',
  suspended: 'danger',
}

export const kycStatusTone: Record<KycStatus, BadgeTone> = {
  pending: 'warning',
  under_review: 'info',
  verified: 'success',
  rejected: 'danger',
  suspended: 'danger',
  expired: 'neutral',
}

export const complaintStatusTone: Record<ComplaintStatus, BadgeTone> = {
  open: 'warning',
  internal: 'info',
  escalated: 'warning',
  admin: 'info',
  arbitration: 'danger',
  resolved: 'success',
}

export const ticketStatusTone: Record<TicketStatus, BadgeTone> = {
  open: 'danger',
  in_progress: 'info',
  waiting: 'warning',
  resolved: 'success',
  closed: 'neutral',
}

export const priorityTone: Record<string, BadgeTone> = {
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  urgent: 'danger',
}