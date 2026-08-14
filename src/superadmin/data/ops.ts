import type { AuditEntry, Complaint, Contract, KycReview, Organization, Review, Ticket } from '@/common/types/ops'

export const complaints: Complaint[] = [
  { id: 'cp-01', ref: 'CMP-221', customer: 'Anita Verma', provider: 'Ravi Shinde', type: 'no_show', status: 'open', priority: 'high', raised: 'Aug 12, 2026', country: 'India' },
  { id: 'cp-02', ref: 'CMP-220', customer: 'Ramesh Adhikari', provider: 'Hari Bahadur', type: 'damage', status: 'escalated', priority: 'high', raised: 'Aug 10, 2026', country: 'Nepal' },
  { id: 'cp-03', ref: 'CMP-219', customer: 'Kiran Thapa', provider: 'Sita Kumari', type: 'fraud', status: 'arbitration', priority: 'urgent', raised: 'Aug 08, 2026', country: 'Nepal' },
  { id: 'cp-04', ref: 'CMP-218', customer: 'Sneha Patel', provider: 'Amit Kumar', type: 'overcharging', status: 'internal', priority: 'medium', raised: 'Aug 06, 2026', country: 'India' },
  { id: 'cp-05', ref: 'CMP-217', customer: 'Bibek Gurung', provider: 'Laxmi Tamang', type: 'poor_service', status: 'resolved', priority: 'low', raised: 'Aug 03, 2026', country: 'Nepal' },
]

export const tickets: Ticket[] = [
  { id: 'tk-01', subject: 'Unable to complete KYC upload', requester: 'Maya Rai', category: 'KYC', status: 'open', priority: 'high', assignee: 'Manisha Lama', updated: '2h ago', country: 'Nepal' },
  { id: 'tk-02', subject: 'Payout delayed — bank details wrong', requester: 'Vikram Joshi', category: 'Payments', status: 'in_progress', priority: 'urgent', assignee: 'Finance Team', updated: '5h ago', country: 'India' },
  { id: 'tk-03', subject: 'Refund not received for bk-1035', requester: 'Priya Sharma', category: 'Billing', status: 'waiting', priority: 'medium', assignee: 'Finance Team', updated: '1d ago', country: 'India' },
  { id: 'tk-04', subject: 'How to add second branch?', requester: 'Hotel Everest', category: 'B2B', status: 'resolved', priority: 'low', assignee: 'Support Team', updated: '2d ago', country: 'Nepal' },
  { id: 'tk-05', subject: 'Report abusive provider chat', requester: 'Anita Verma', category: 'Trust & Safety', status: 'in_progress', priority: 'high', assignee: 'Trust Team', updated: '3h ago', country: 'India' },
  { id: 'tk-06', subject: 'Booking mismatch on recurring plan', requester: 'Sunrise School', category: 'B2B', status: 'open', priority: 'medium', assignee: 'Unassigned', updated: '4h ago', country: 'Nepal' },
]

export const reviews: Review[] = [
  { id: 'rv-01', customer: 'Priya Sharma', provider: 'Amit Kumar', service: 'AC Repair', quality: 5, professionalism: 5, timeliness: 4, communication: 5, value: 4, comment: 'Fast and clean work, arrived on time.', date: 'Aug 11, 2026', country: 'India' },
  { id: 'rv-02', customer: 'Sneha Patel', provider: 'Vikram Joshi', service: 'Car Wash', quality: 4, professionalism: 4, timeliness: 5, communication: 4, value: 5, comment: 'Very good detailing service.', date: 'Aug 10, 2026', country: 'India' },
  { id: 'rv-03', customer: 'Bibek Gurung', provider: 'Laxmi Tamang', service: 'House Cleaning', quality: 5, professionalism: 5, timeliness: 5, communication: 5, value: 5, comment: 'Excellent, spotless home!', date: 'Aug 05, 2026', country: 'Nepal' },
  { id: 'rv-04', customer: 'Kiran Thapa', provider: 'Sita Kumari', service: 'Computer Repair', quality: 2, professionalism: 2, timeliness: 3, communication: 2, value: 2, comment: 'Job half done, had to call again.', date: 'Jul 28, 2026', country: 'Nepal' },
]

export const organizations: Organization[] = [
  { id: 'org-01', name: 'Hotel Everest', type: 'Hotel', country: 'Nepal', branches: 3, staff: 12, plan: 'Golden', status: 'active', since: 'Mar 2025' },
  { id: 'org-02', name: 'Sunrise Public School', type: 'School', country: 'Nepal', branches: 2, staff: 8, plan: 'Silver', status: 'active', since: 'Jun 2025' },
  { id: 'org-03', name: 'City Care Hospital', type: 'Hospital', country: 'India', branches: 4, staff: 25, plan: 'Diamond', status: 'active', since: 'Jan 2025' },
  { id: 'org-04', name: 'Nexus Tech Park', type: 'Office Complex', country: 'India', branches: 6, staff: 30, plan: 'Platinum', status: 'active', since: 'Oct 2025' },
  { id: 'org-05', name: 'Green Valley Factory', type: 'Factory', country: 'India', branches: 1, staff: 5, plan: 'Bronze', status: 'suspended', since: 'Feb 2026' },
]

export const contracts: Contract[] = [
  { id: 'ct-01', org: 'Hotel Everest', service: 'House Cleaning', branch: 'Kathmandu — Thamel', frequency: 'Daily', start: 'Apr 01, 2025', end: 'Mar 31, 2027', amount: 60000, status: 'active' },
  { id: 'ct-02', org: 'City Care Hospital', service: 'AC Maintenance', branch: 'Mumbai — Andheri', frequency: 'Monthly', start: 'Feb 01, 2025', end: 'Jan 31, 2026', amount: 240000, status: 'active' },
  { id: 'ct-03', org: 'Sunrise Public School', service: 'Plumbing & Fixes', branch: 'Pokhara — Lakeside', frequency: 'Weekly', start: 'Jul 01, 2025', end: 'Jun 30, 2026', amount: 96000, status: 'active' },
  { id: 'ct-04', org: 'Nexus Tech Park', service: 'Office Cleaning', branch: 'Bengaluru — Whitefield', frequency: 'Daily', start: 'Nov 01, 2025', end: 'Oct 31, 2026', amount: 420000, status: 'active' },
  { id: 'ct-05', org: 'Green Valley Factory', service: 'Mason & Repair', branch: 'Pune — MIDC', frequency: 'Monthly', start: 'Mar 01, 2026', end: 'Feb 28, 2027', amount: 120000, status: 'draft' },
]

export const kycReviews: KycReview[] = [
  { id: 'kyc-01', provider: 'Laxmi Tamang', country: 'Nepal', docType: 'Citizenship + Address Proof', submitted: 'Aug 11, 2026', age: 2, status: 'pending' },
  { id: 'kyc-02', provider: 'Maya Rai', country: 'Nepal', docType: 'Citizenship', submitted: 'Aug 10, 2026', age: 3, status: 'pending' },
  { id: 'kyc-03', provider: 'Suresh Maharjan', country: 'Nepal', docType: 'Business Registration Renewal', submitted: 'Aug 09, 2026', age: 4, status: 'under_review' },
  { id: 'kyc-04', provider: 'Ravi Shinde', country: 'India', docType: 'Aadhaar + PAN', submitted: 'Aug 08, 2026', age: 5, status: 'pending' },
  { id: 'kyc-05', provider: 'Hari Bahadur', country: 'Nepal', docType: 'Skill Certificate', submitted: 'Aug 06, 2026', age: 7, status: 'under_review' },
]

export const auditLog: AuditEntry[] = [
  { id: 'au-01', timestamp: 'Aug 13, 2026 09:14', actor: 'Mr. SKM', role: 'Super Admin', action: 'Login', resource: 'Session', scope: 'Global', ip: '103.94.8.11', result: 'success' },
  { id: 'au-02', timestamp: 'Aug 13, 2026 08:55', actor: 'Manisha Lama', role: 'KYC Admin', action: 'Approve', resource: 'KYC #kyc-03', scope: 'Nepal', ip: '110.44.118.2', result: 'success' },
  { id: 'au-03', timestamp: 'Aug 12, 2026 19:02', actor: 'Neha Kapoor', role: 'Country Admin', action: 'Suspend', resource: 'Provider p-007', scope: 'India', ip: '49.36.12.8', result: 'success' },
  { id: 'au-04', timestamp: 'Aug 12, 2026 17:40', actor: 'Sanjay Verma', role: 'Finance Admin', action: 'Refund', resource: 'TXN-88410', scope: 'India', ip: '103.71.44.9', result: 'denied' },
  { id: 'au-05', timestamp: 'Aug 12, 2026 15:21', actor: 'Prakash Karki', role: 'Country Admin', action: 'Edit', resource: 'Service pricing (Nepal)', scope: 'Nepal', ip: '110.44.120.3', result: 'success' },
  { id: 'au-06', timestamp: 'Aug 11, 2026 14:33', actor: 'Divya Nair', role: 'State Admin', action: 'Export', resource: 'Provider report', scope: 'Maharashtra', ip: '49.36.201.5', result: 'success' },
  { id: 'au-07', timestamp: 'Aug 11, 2026 10:12', actor: 'Sanjay Gupta', role: 'District Admin', action: 'Approve', resource: 'Booking bk-1036', scope: 'Kathmandu', ip: '103.94.20.7', result: 'success' },
]
