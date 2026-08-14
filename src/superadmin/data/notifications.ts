export type NotificationType = 'system' | 'booking' | 'finance' | 'trust' | 'location'

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  body: string
  time: string
  read: boolean
  reminderAt?: number
}

export const notificationTypeLabels: Record<NotificationType, string> = {
  system: 'System',
  booking: 'Bookings',
  finance: 'Finance',
  trust: 'Trust & Safety',
  location: 'Location',
}

export const seedNotifications: AppNotification[] = [
  { id: 'n1', type: 'booking', title: 'New booking requested', body: 'B-1042 · Plumbing · Kathmandu, Bagmati — matching engine looking for providers.', time: '2m ago', read: false },
  { id: 'n2', type: 'finance', title: 'Payout batch completed', body: '₹4.2L paid out to 318 providers via Razorpay.', time: '14m ago', read: false },
  { id: 'n3', type: 'trust', title: 'Complaint escalated', body: 'C-0881 escalated to arbitration — P1 priority, both parties notified.', time: '38m ago', read: false },
  { id: 'n4', type: 'system', title: 'Capacity alert', body: 'Matching queue at 82% load in Nepal — autoscaling engaged.', time: '1h ago', read: false },
  { id: 'n5', type: 'booking', title: 'KYC review completed', body: '12 provider KYC submissions approved by the country ops team.', time: '2h ago', read: true },
  { id: 'n6', type: 'finance', title: 'Refund approved', body: '₹4,500 refund approved for booking B-1031 after arbitration.', time: '3h ago', read: true },
  { id: 'n7', type: 'location', title: 'New city coverage added', body: 'Butwal, Lumbini expanded to full ward coverage — 19 wards live.', time: '5h ago', read: true },
  { id: 'n8', type: 'system', title: 'Security: new device login', body: 'Admin sign-in from New Delhi, IN on an unrecognized device (2FA passed).', time: '8h ago', read: true },
  { id: 'n9', type: 'booking', title: 'Peak hour started', body: 'Bookings flowing at 1,240/hour across Nepal & India — SLA at 99.2%.', time: '12h ago', read: true },
  { id: 'n10', type: 'trust', title: 'Provider suspended', body: 'Provider suspended pending investigation after fraud complaint C-0874.', time: '1d ago', read: true },
]

export const incomingNotificationPool: Omit<AppNotification, 'id' | 'time' | 'read' | 'reminderAt'>[] = [
  { type: 'booking', title: 'New booking requested', body: 'B-1051 · Home cleaning · Lalitpur — 3 providers shortlisted.' },
  { type: 'finance', title: 'Commission batch settled', body: 'NPR 8.4L commission settled for the last 7 days.' },
  { type: 'system', title: 'Queue drained', body: 'All open queues processed within SLA — no backlog.' },
  { type: 'trust', title: 'Review flagged', body: 'A review on P-2042 was flagged as suspicious by 6 users.' },
  { type: 'location', title: 'Coverage gap detected', body: 'Pokhara, Kaski shows 0 providers in 3 wards — action recommended.' },
  { type: 'booking', title: 'No-show reported', body: 'Booking B-1048 marked no-show by customer — refund flow started.' },
  { type: 'finance', title: 'Withdrawal requested', body: 'Provider P-3387 requested NPR 25,000 withdrawal.' },
  { type: 'system', title: 'SLA compliance', body: 'p99 API latency 41 ms — within the 150 ms budget.' },
]

let incomingIndex = 0

export function nextIncomingNotification(): AppNotification {
  const template = incomingNotificationPool[incomingIndex % incomingNotificationPool.length]
  incomingIndex += 1
  return {
    ...template,
    id: `in-${Date.now()}`,
    time: 'just now',
    read: false,
  }
}

export type AudienceKind = 'public' | 'all_admins' | 'admins' | 'users'

export const audienceLabels: Record<AudienceKind, string> = {
  public: 'Public — all users & admins',
  all_admins: 'All admins',
  admins: 'Specific admins',
  users: 'Specific users',
}

export interface SentNotification {
  id: string
  title: string
  body: string
  type: NotificationType
  audience: AudienceKind
  recipients: string[]
  sentAt: string
  delivered: number
}

export function sentNotificationStats(sent: SentNotification[]) {
  const totalRecipients = sent.reduce((sum, item) => sum + item.delivered, 0)
  const byAudience = sent.reduce<Record<AudienceKind, number>>(
    (acc, item) => {
      acc[item.audience] = (acc[item.audience] ?? 0) + item.delivered
      return acc
    },
    { public: 0, all_admins: 0, admins: 0, users: 0 },
  )
  return { totalRecipients, byAudience }
}
