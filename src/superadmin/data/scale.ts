export const scaleModel = {
  users: {
    total: 10_234_567,
    np: 3_891_128,
    in: 6_343_439,
    growthPerMonth: 4.6,
    segments: {
      New: 1_840_000,
      Active: 5_720_000,
      'High-Value': 864_000,
      Inactive: 1_810_567,
    },
    demandPerDay: 240_000,
  },

  providers: {
    total: 30_480,
    np: 14_120,
    in: 16_360,
    byPlan: {
      Free: 20_480,
      Bronze: 2_000,
      Silver: 2_000,
      Golden: 2_000,
      Platinum: 2_000,
      Diamond: 2_000,
    },
    byKyc: {
      verified: 24_860,
      under_review: 620,
      pending: 4_400,
      rejected: 600,
    },
  },

  admins: {
    total: 50_000,
    np: 21_000,
    in: 29_000,
    twoFaCompliance: 96.2,
    hierarchy: [
      { role: 'Super Admin', count: 1, note: 'Global — Mr. SKM only' },
      { role: 'Country Admin', count: 2, note: 'One per country' },
      { role: 'State Admin', count: 8, note: 'Nepal 4 · India 4' },
      { role: 'District Admin', count: 40, note: 'Nepal 20 · India 20' },
      { role: 'City / Ward Admin', count: 49_949, note: 'Operate within their city only' },
    ],
  },

  subscriptions: {
    capacityPerTier: 2_000,
    byPlan: {
      Free: { filled: 20_480, capacity: 30_000 },
      Bronze: { filled: 1_912, capacity: 2_000 },
      Silver: { filled: 1_560, capacity: 2_000 },
      Golden: { filled: 1_884, capacity: 2_000 },
      Platinum: { filled: 2_000, capacity: 2_000 },
      Diamond: { filled: 2_000, capacity: 2_000 },
    },
  },

  bookings: {
    perDay: 240_000,
    peakConcurrent: 18_500,
    funnel: [
      { stage: 'Requested', value: 240_000, conversion: 100 },
      { stage: 'Matched', value: 198_000, conversion: 82.5 },
      { stage: 'Provider Assigned', value: 172_000, conversion: 71.7 },
      { stage: 'Service Started', value: 148_000, conversion: 61.7 },
      { stage: 'Completed & Paid', value: 132_000, conversion: 55.0 },
    ],
  },

  capacity: {
    load: 82,
    slaCompliance: 96.2,
    queues: {
      kyc: { open: 12_400, sla: '> 72h pending', level: 'P1' },
      disputes: { open: 3_400, sla: '240 overdue', level: 'P2' },
      tickets: { open: 8_200, sla: '96% within 24h', level: 'P2' },
      escrowHolds: { open: 1_100, sla: 'amount held', level: 'P3' },
    },
  },

  regionDistribution: {
    np: [
      { label: 'Bagmati', value: 38, color: '#3d6bf0' },
      { label: 'Gandaki', value: 16, color: '#22c55e' },
      { label: 'Koshi', value: 15, color: '#f59e0b' },
      { label: 'Lumbini', value: 14, color: '#8b5cf6' },
      { label: 'Other states', value: 17, color: '#94a3b8' },
    ],
    in: [
      { label: 'Uttar Pradesh', value: 20, color: '#3d6bf0' },
      { label: 'Maharashtra', value: 22, color: '#22c55e' },
      { label: 'Delhi NCR', value: 18, color: '#f59e0b' },
      { label: 'Karnataka', value: 16, color: '#8b5cf6' },
      { label: 'Other states', value: 24, color: '#94a3b8' },
    ],
  },

  alerts: [
    { id: 'al-01', level: 'P1', title: 'KYC SLA breach', detail: '12,400 providers waiting more than 72 hours in Nepal + India.', action: 'Open KYC queue' },
    { id: 'al-02', level: 'P2', title: 'Dispute backlog', detail: '240 disputes past the 48h resolution SLA this week.', action: 'Review disputes' },
    { id: 'al-03', level: 'P2', title: 'Fraud signals', detail: '118 high-risk transactions flagged by the payment guard.', action: 'View flags' },
    { id: 'al-04', level: 'P3', title: 'Mumbai DC latency', detail: 'Resolved — p99 latency back to 38 ms after autoscaling.', action: 'View status' },
  ],

  strategy: [
    { step: 1, title: 'Geographic sharding', detail: 'Data is partitioned by country → state → district → city. Every query is scoped to one shard — no full-table scans on 1 Cr+ rows.' },
    { step: 2, title: 'Search-first listing', detail: 'Nothing lists without filters. Registries return bounded windows (≤ 100 rows) after applying region + plan + status.' },
    { step: 3, title: 'Aggregation layer', detail: 'Live counts (users, providers, bookings) are pre-computed and cached; dashboards render aggregates instantly.' },
    { step: 4, title: 'Pagination + segmentation', detail: 'Results are navigated by segment pages, never loaded wholesale — 30,480 providers browse in pages of 10–50.' },
    { step: 5, title: 'Role-scoped access', detail: '50,000 admins see only their shard. Sensitive actions (country suspend, tier pricing) are Super Admin-only.' },
  ],
} as const
