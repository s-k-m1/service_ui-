import type { PackageMember, SubscriptionStatus } from '@/common/types'

export interface MemberEvaluation {
  status: SubscriptionStatus
  reason?: string
  daysLeft: number
}

export function daysBetween(from: Date, iso?: string): number {
  if (!iso || iso === '—') return Number.POSITIVE_INFINITY
  const to = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  return Math.ceil((to.getTime() - from.getTime()) / 86_400_000)
}

export function formatDate(iso?: string): string {
  if (!iso) return '—'
  return new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function toDateInputValue(iso?: string): string {
  if (!iso || iso === '—') return ''
  return (iso.length === 10 ? iso : iso.slice(0, 10)) as string
}

export function evaluateMember(
  member: Pick<PackageMember, 'package' | 'status' | 'expiresAt' | 'graceUntil'>,
  now: Date = new Date(),
  autoWarningDays = 7,
): MemberEvaluation {
  const daysLeft = daysBetween(now, member.expiresAt)

  if (member.package === 'Free') {
    return { status: member.status, daysLeft: Number.POSITIVE_INFINITY }
  }

  if (member.status === 'suspended' || member.status === 'cancelled') {
    return { status: member.status, reason: `Manually ${member.status} by admin`, daysLeft }
  }

  if (!member.expiresAt) {
    return { status: member.status, daysLeft }
  }

  const expires = new Date(`${member.expiresAt.slice(0, 10)}T00:00:00`)
  const graceEnd = member.graceUntil
    ? new Date(`${member.graceUntil.slice(0, 10)}T00:00:00`)
    : expires

  if (now >= graceEnd) {
    return {
      status: 'suspended',
      reason: `Auto-suspended — expired ${formatDate(member.expiresAt)}, grace ended ${formatDate(member.graceUntil)}`,
      daysLeft,
    }
  }

  if (now >= expires) {
    return {
      status: 'expired',
      reason: `Expired ${formatDate(member.expiresAt)} — grace until ${formatDate(member.graceUntil)}`,
      daysLeft,
    }
  }

  if (daysLeft <= autoWarningDays) {
    return {
      status: member.status,
      reason: `Expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'} — auto-warning sent`,
      daysLeft,
    }
  }

  return { status: member.status, daysLeft }
}