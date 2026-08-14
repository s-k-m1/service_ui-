import type { PackageAdmin, PackageMember } from '@/common/types/finance'
import type { PlanTier } from '@/common/types'
import { loadAdminExtras, loadMemberExtras } from './registrations'

export const managedTiers: PlanTier[] = ['Free', 'Bronze', 'Silver', 'Golden', 'Platinum', 'Diamond']

export const packageBudgets: Record<PlanTier, number> = {
  Free: 0,
  Bronze: 5000,
  Silver: 15000,
  Golden: 30000,
  Platinum: 60000,
  Diamond: 150000,
}

export const packageMembers: PackageMember[] = [
  { id: 'pm-01', name: 'Vikram Joshi', type: 'Provider', place: 'Mumbai, India', package: 'Diamond', status: 'active', joined: 'Apr 2025', startedAt: '2025-04-01', expiresAt: '2026-09-15', graceUntil: '2026-09-22', lastPaymentAt: '2026-08-01', autoRenew: true, nextBilling: 'Sep 15, 2026', amount: 1788, bookings: 175, spend: 41200, autoWarning: true },
  { id: 'pm-02', name: 'City Care Hospital', type: 'Business', place: 'Mumbai, India', package: 'Diamond', status: 'active', joined: 'Jan 2025', startedAt: '2025-01-15', expiresAt: '2026-08-30', graceUntil: '2026-09-06', lastPaymentAt: '2026-08-02', autoRenew: true, nextBilling: 'Aug 30, 2026', amount: 1788, bookings: 62, spend: 284000, autoWarning: true },
  { id: 'pm-03', name: 'Nexus Tech Park', type: 'Business', place: 'Bengaluru, India', package: 'Diamond', status: 'active', joined: 'Oct 2025', startedAt: '2025-10-01', expiresAt: '2026-10-01', graceUntil: '2026-10-08', lastPaymentAt: '2026-07-30', autoRenew: true, nextBilling: 'Oct 01, 2026', amount: 1788, bookings: 41, spend: 196000, autoWarning: true },
  { id: 'pm-04', name: 'Amit Kumar', type: 'Provider', place: 'New Delhi, India', package: 'Platinum', status: 'active', joined: 'Jan 2026', startedAt: '2026-01-10', expiresAt: '2026-08-18', graceUntil: '2026-08-25', lastPaymentAt: '2026-08-10', autoRenew: true, nextBilling: 'Aug 18, 2026', amount: 474, bookings: 205, spend: 39100, autoWarning: true },
  { id: 'pm-05', name: 'Hotel Everest', type: 'Business', place: 'Kathmandu, Nepal', package: 'Platinum', status: 'active', joined: 'Mar 2025', startedAt: '2025-03-05', expiresAt: '2026-09-05', graceUntil: '2026-09-12', lastPaymentAt: '2026-08-05', autoRenew: true, nextBilling: 'Sep 05, 2026', amount: 474, bookings: 88, spend: 142000, autoWarning: true },
  { id: 'pm-06', name: 'Priya Sharma', type: 'Customer', place: 'New Delhi, India', package: 'Platinum', status: 'trial', joined: 'Aug 2026', startedAt: '2026-08-01', expiresAt: '2026-08-31', graceUntil: '2026-09-07', lastPaymentAt: '—', autoRenew: false, nextBilling: 'Aug 31, 2026', amount: 0, bookings: 24, spend: 48500, autoWarning: false },
  { id: 'pm-07', name: 'Suresh Maharjan', type: 'Provider', place: 'Kathmandu, Nepal', package: 'Golden', status: 'active', joined: 'Mar 2026', startedAt: '2026-03-01', expiresAt: '2026-08-15', graceUntil: '2026-08-22', lastPaymentAt: '2026-08-12', autoRenew: true, nextBilling: 'Aug 15, 2026', amount: 117, bookings: 310, spend: 24800, autoWarning: true },
  { id: 'pm-08', name: 'Sunrise Public School', type: 'Business', place: 'Pokhara, Nepal', package: 'Golden', status: 'active', joined: 'Jun 2025', startedAt: '2025-06-01', expiresAt: '2026-09-25', graceUntil: '2026-10-02', lastPaymentAt: '2026-08-08', autoRenew: true, nextBilling: 'Sep 25, 2026', amount: 117, bookings: 34, spend: 64000, autoWarning: true },
  { id: 'pm-09', name: 'Sneha Patel', type: 'Customer', place: 'Mumbai, India', package: 'Golden', status: 'active', joined: 'Nov 2025', startedAt: '2025-11-01', expiresAt: '2026-11-01', graceUntil: '2026-11-08', lastPaymentAt: '2026-07-25', autoRenew: true, nextBilling: 'Nov 01, 2026', amount: 117, bookings: 31, spend: 62000, autoWarning: true },
  { id: 'pm-10', name: 'Ramesh Adhikari', type: 'Customer', place: 'Kathmandu, Nepal', package: 'Golden', status: 'grace', joined: 'Mar 2025', startedAt: '2025-03-10', expiresAt: '2026-08-06', graceUntil: '2026-08-16', lastPaymentAt: '2026-07-20', autoRenew: false, nextBilling: '—', amount: 117, bookings: 11, spend: 18500, autoWarning: true },
  { id: 'pm-11', name: 'Laxmi Tamang', type: 'Provider', place: 'Pokhara, Nepal', package: 'Silver', status: 'trial', joined: 'Jul 2026', startedAt: '2026-07-20', expiresAt: '2026-08-28', graceUntil: '2026-09-04', lastPaymentAt: '—', autoRenew: false, nextBilling: 'Aug 28, 2026', amount: 0, bookings: 420, spend: 8300, autoWarning: false },
  { id: 'pm-12', name: 'Hari Bahadur', type: 'Provider', place: 'Butwal, Nepal', package: 'Silver', status: 'active', joined: 'Aug 2025', startedAt: '2025-08-15', expiresAt: '2026-09-20', graceUntil: '2026-09-27', lastPaymentAt: '2026-08-11', autoRenew: true, nextBilling: 'Sep 20, 2026', amount: 19, bookings: 90, spend: 9700, autoWarning: true },
  { id: 'pm-13', name: 'Kiran Thapa', type: 'Customer', place: 'Biratnagar, Nepal', package: 'Silver', status: 'cancelled', joined: 'Sep 2025', startedAt: '2025-09-01', expiresAt: '2026-07-31', graceUntil: '2026-08-07', lastPaymentAt: '2026-07-01', autoRenew: false, nextBilling: '—', amount: 0, bookings: 1, spend: 900, autoWarning: false },
  { id: 'pm-14', name: 'Maya Rai', type: 'Provider', place: 'Biratnagar, Nepal', package: 'Bronze', status: 'grace', joined: 'Feb 2026', startedAt: '2026-02-10', expiresAt: '2026-07-25', graceUntil: '2026-08-05', lastPaymentAt: '2026-07-01', autoRenew: false, nextBilling: '—', amount: 9, bookings: 150, spend: 6100, autoWarning: true },
  { id: 'pm-15', name: 'Anita Verma', type: 'Customer', place: 'Bengaluru, India', package: 'Bronze', status: 'active', joined: 'May 2026', startedAt: '2026-05-01', expiresAt: '2026-08-22', graceUntil: '2026-08-29', lastPaymentAt: '2026-08-01', autoRenew: true, nextBilling: 'Aug 22, 2026', amount: 9, bookings: 9, spend: 15800, autoWarning: true },
  { id: 'pm-16', name: 'Rahul Singh', type: 'Customer', place: 'Lucknow, India', package: 'Bronze', status: 'active', joined: 'Jul 2026', startedAt: '2026-07-05', expiresAt: '2026-09-05', graceUntil: '2026-09-12', lastPaymentAt: '2026-08-06', autoRenew: true, nextBilling: 'Sep 05, 2026', amount: 9, bookings: 1, spend: 1500, autoWarning: false },
  { id: 'pm-17', name: 'Ravi Shinde', type: 'Provider', place: 'Pune, India', package: 'Free', status: 'active', joined: 'Nov 2025', startedAt: '2025-11-20', expiresAt: '—', graceUntil: '—', lastPaymentAt: '—', autoRenew: false, nextBilling: '—', amount: 0, bookings: 130, spend: 4200, autoWarning: false },
  { id: 'pm-18', name: 'Sita Kumari', type: 'Provider', place: 'Lucknow, India', package: 'Free', status: 'suspended', joined: 'Jun 2026', startedAt: '2026-06-01', expiresAt: '—', graceUntil: '—', lastPaymentAt: '—', autoRenew: false, nextBilling: '—', amount: 0, bookings: 48, spend: 0, autoWarning: false },
  { id: 'pm-19', name: 'Bibek Gurung', type: 'Customer', place: 'Pokhara, Nepal', package: 'Free', status: 'active', joined: 'Jul 2026', startedAt: '2026-07-10', expiresAt: '—', graceUntil: '—', lastPaymentAt: '—', autoRenew: false, nextBilling: '—', amount: 0, bookings: 2, spend: 3200, autoWarning: false },
  { id: 'pm-20', name: 'Krishna Hardware Shop', type: 'Business', place: 'Biratnagar, Nepal', package: 'Free', status: 'active', joined: 'Jan 2026', startedAt: '2026-01-05', expiresAt: '—', graceUntil: '—', lastPaymentAt: '—', autoRenew: false, nextBilling: '—', amount: 0, bookings: 18, spend: 5400, autoWarning: false },
]

export const packageAdmins: PackageAdmin[] = [
  { id: 'pa-01', name: 'Roshan Chhetri', email: 'roshan@sewadirect.app', package: 'Diamond', place: 'Mumbai, India', permissions: ['Members', 'Bookings', 'Finance', 'Marketing'], status: 'active', lastActive: '2h ago' },
  { id: 'pa-02', name: 'Anjali Rawat', email: 'anjali@sewadirect.app', package: 'Diamond', place: 'Bengaluru, India', permissions: ['Members', 'KYC', 'Reports'], status: 'active', lastActive: '1d ago' },
  { id: 'pa-03', name: 'Gopal Karki', email: 'gopal@sewadirect.app', package: 'Platinum', place: 'New Delhi, India', permissions: ['Members', 'Bookings', 'Finance'], status: 'suspended', lastActive: '5d ago' },
  { id: 'pa-04', name: 'Sunita Basnet', email: 'sunita@sewadirect.app', package: 'Platinum', place: 'Kathmandu, Nepal', permissions: ['Members', 'KYC', 'Bookings', 'Reports'], status: 'active', lastActive: '3h ago' },
  { id: 'pa-05', name: 'Pratik Thapa', email: 'pratik@sewadirect.app', package: 'Golden', place: 'Kathmandu, Nepal', permissions: ['Members', 'Bookings', 'Marketing'], status: 'active', lastActive: '6h ago' },
  { id: 'pa-06', name: 'Farhan Ali', email: 'farhan@sewadirect.app', package: 'Golden', place: 'Mumbai, India', permissions: ['Members', 'KYC', 'Reports'], status: 'active', lastActive: '1d ago' },
  { id: 'pa-07', name: 'Deepak Pun', email: 'deepak@sewadirect.app', package: 'Silver', place: 'Pokhara, Nepal', permissions: ['Members', 'Bookings'], status: 'active', lastActive: '4h ago' },
  { id: 'pa-08', name: 'Meera Shrestha', email: 'meera@sewadirect.app', package: 'Silver', place: 'Butwal, Nepal', permissions: ['Members', 'Finance'], status: 'active', lastActive: '2d ago' },
  { id: 'pa-09', name: 'Bishal KC', email: 'bishal@sewadirect.app', package: 'Bronze', place: 'Kathmandu, Nepal', permissions: ['Members', 'KYC'], status: 'active', lastActive: '1h ago' },
  { id: 'pa-10', name: 'Kavita Joshi', email: 'kavita@sewadirect.app', package: 'Bronze', place: 'Lucknow, India', permissions: ['Members', 'Bookings', 'Marketing'], status: 'active', lastActive: '8h ago' },
  { id: 'pa-11', name: 'Nabin Sharma', email: 'nabin@sewadirect.app', package: 'Free', place: 'Kathmandu, Nepal', permissions: ['Members', 'KYC'], status: 'active', lastActive: '3h ago' },
  { id: 'pa-12', name: 'Richa Agarwal', email: 'richa@sewadirect.app', package: 'Free', place: 'New Delhi, India', permissions: ['Members', 'Bookings'], status: 'active', lastActive: '1d ago' },
]

export function membersOf(tier: PlanTier): PackageMember[] {
  return [
    ...packageMembers.filter((member) => member.package === tier),
    ...loadMemberExtras().filter((member) => member.package === tier),
  ]
}

export function adminsOf(tier: PlanTier): PackageAdmin[] {
  return [
    ...packageAdmins.filter((admin) => admin.package === tier),
    ...loadAdminExtras().filter((admin) => admin.package === tier),
  ]
}