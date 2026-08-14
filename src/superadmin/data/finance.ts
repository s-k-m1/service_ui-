import type { Plan, Subscription, Transaction } from '@/common/types/finance'

export const plans: Plan[] = [
  { id: 'free', name: 'Free', priceMonthly: 0, commissionRate: 15, teamSize: 1, cities: 1, visibility: 20, features: ['Basic listing', '10 bookings / month', 'Standard visibility', 'Email support'], color: '#64748b' },
  { id: 'bronze', name: 'Bronze', priceMonthly: 9, commissionRate: 12, teamSize: 3, cities: 2, visibility: 35, features: ['Everything in Free', 'Unlimited bookings', '2 service cities', 'Priority chat support'], color: '#b45309' },
  { id: 'silver', name: 'Silver', priceMonthly: 19, commissionRate: 10, teamSize: 5, cities: 5, visibility: 50, features: ['Everything in Bronze', '5 service cities', '50% visibility boost', 'KYC priority review'], color: '#94a3b8' },
  { id: 'gold', name: 'Golden', priceMonthly: 39, commissionRate: 8, teamSize: 10, cities: 10, visibility: 70, features: ['Everything in Silver', '10 service cities', 'Featured in listings', 'Advanced analytics'], color: '#f59e0b', popular: true },
  { id: 'platinum', name: 'Platinum', priceMonthly: 79, commissionRate: 6, teamSize: 25, cities: 999, visibility: 90, features: ['Everything in Gold', 'All cities in country', 'Top visibility', 'Dedicated account manager'], color: '#0ea5e9' },
  { id: 'diamond', name: 'Diamond', priceMonthly: 149, commissionRate: 4, teamSize: 999, cities: 999, visibility: 100, features: ['Everything in Platinum', 'Multi-country coverage', 'Homepage featured', 'Marketing campaigns', 'SLA guarantees'], color: '#8b5cf6' },
]

export const subscriptions: Subscription[] = [
  { id: 'sub-01', provider: 'Vikram Joshi', plan: 'Diamond', cycle: 'annually', status: 'active', amount: 1788, started: 'Apr 2025', nextBilling: 'Sep 15, 2026', expiresAt: '2026-09-15', graceUntil: '2026-09-22' },
  { id: 'sub-02', provider: 'Amit Kumar', plan: 'Platinum', cycle: 'half_yearly', status: 'active', amount: 474, started: 'Jan 2026', nextBilling: 'Aug 18, 2026', expiresAt: '2026-08-18', graceUntil: '2026-08-25' },
  { id: 'sub-03', provider: 'Suresh Maharjan', plan: 'Golden', cycle: 'quarterly', status: 'active', amount: 117, started: 'Mar 2026', nextBilling: 'Aug 15, 2026', expiresAt: '2026-08-15', graceUntil: '2026-08-22' },
  { id: 'sub-04', provider: 'Laxmi Tamang', plan: 'Silver', cycle: 'monthly', status: 'trial', amount: 0, started: 'Jul 2026', nextBilling: 'Aug 28, 2026', expiresAt: '2026-08-28', graceUntil: '2026-09-04' },
  { id: 'sub-05', provider: 'Hari Bahadur', plan: 'Silver', cycle: 'monthly', status: 'active', amount: 19, started: 'Aug 2025', nextBilling: 'Sep 20, 2026', expiresAt: '2026-09-20', graceUntil: '2026-09-27' },
  { id: 'sub-06', provider: 'Maya Rai', plan: 'Bronze', cycle: 'monthly', status: 'grace', amount: 9, started: 'Feb 2026', nextBilling: '—', expiresAt: '2026-07-25', graceUntil: '2026-08-05' },
  { id: 'sub-07', provider: 'Ravi Shinde', plan: 'Free', cycle: 'monthly', status: 'active', amount: 0, started: 'Nov 2025', nextBilling: '—' },
  { id: 'sub-08', provider: 'Sita Kumari', plan: 'Free', cycle: 'monthly', status: 'cancelled', amount: 0, started: 'Jun 2026', nextBilling: '—' },
]

export const transactions: Transaction[] = [
  { id: 'tx-01', ref: 'TXN-88421', date: 'Aug 13, 2026', type: 'booking_payment', description: 'Booking bk-1042 — AC Repair (Delhi)', account: 'Amit Kumar', amount: 1400, status: 'success', country: 'India' },
  { id: 'tx-02', ref: 'TXN-88420', date: 'Aug 13, 2026', type: 'commission', description: 'Commission (8%) — bk-1041', account: 'Platform', amount: -76, status: 'success', country: 'India' },
  { id: 'tx-03', ref: 'TXN-88418', date: 'Aug 12, 2026', type: 'subscription', description: 'Gold plan renewal — Suresh Maharjan', account: 'Suresh Maharjan', amount: 117, status: 'success', country: 'Nepal' },
  { id: 'tx-04', ref: 'TXN-88415', date: 'Aug 12, 2026', type: 'withdrawal', description: 'Wallet withdrawal to bank', account: 'Vikram Joshi', amount: -15000, status: 'pending', country: 'India' },
  { id: 'tx-05', ref: 'TXN-88410', date: 'Aug 11, 2026', type: 'refund', description: 'Refund — cancelled booking bk-1035', account: 'Priya Sharma', amount: -2500, status: 'success', country: 'India' },
  { id: 'tx-06', ref: 'TXN-88405', date: 'Aug 10, 2026', type: 'payout', description: 'Weekly payout batch — 142 providers', account: 'Providers', amount: -41200, status: 'success', country: 'Global' },
  { id: 'tx-07', ref: 'TXN-88401', date: 'Aug 09, 2026', type: 'booking_payment', description: 'Booking bk-1036 — Packing & Moving', account: 'Hari Bahadur', amount: 8000, status: 'pending', country: 'Nepal' },
  { id: 'tx-08', ref: 'TXN-88395', date: 'Aug 08, 2026', type: 'subscription', description: 'Diamond plan renewal — Vikram Joshi', account: 'Vikram Joshi', amount: 149, status: 'success', country: 'India' },
  { id: 'tx-09', ref: 'TXN-88390', date: 'Aug 07, 2026', type: 'commission', description: 'Commission (6%) — bk-1040', account: 'Platform', amount: -42, status: 'success', country: 'India' },
  { id: 'tx-10', ref: 'TXN-88388', date: 'Aug 06, 2026', type: 'booking_payment', description: 'Booking bk-1034 — Wiring & Fitting', account: 'Amit Kumar', amount: 1800, status: 'success', country: 'India' },
]
