export type SupportChannel = 'email' | 'chat' | 'phone' | 'in_app'
export type SupportStatus = 'open' | 'replied' | 'resolved'
export type SupportPriority = 'low' | 'normal' | 'high' | 'urgent'

export interface SupportMessage {
  id: string
  from: string
  email: string
  channel: SupportChannel
  subject: string
  body: string
  status: SupportStatus
  priority: SupportPriority
  date: string
  reply?: string
}

export const supportMessages: SupportMessage[] = [
  {
    id: 'sm-01',
    from: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    channel: 'email',
    subject: 'Refund not credited after cancellation',
    body: 'I cancelled booking bk-1035 two days ago but the refund of Rs. 2,500 has not reached my bank account yet. Please check.',
    status: 'open',
    priority: 'urgent',
    date: 'Aug 13, 2026',
  },
  {
    id: 'sm-02',
    from: 'Vikram Joshi',
    email: 'vikram@joshicleaning.in',
    channel: 'chat',
    subject: 'Payout batch delayed this week',
    body: 'My weekly payout shows as pending since Monday. The earlier batches always cleared on time. Anything wrong?',
    status: 'replied',
    priority: 'high',
    date: 'Aug 12, 2026',
    reply: 'The payout run was moved to Thursday due to the bank holiday. Your funds will clear by tomorrow evening.',
  },
  {
    id: 'sm-03',
    from: 'Suresh Maharjan',
    email: 'suresh.maharjan@outlook.com',
    channel: 'in_app',
    subject: 'Golden plan renewal charged double',
    body: 'I was billed NPR 117 twice for my Golden plan renewal on Aug 12. One payment should be reversed.',
    status: 'open',
    priority: 'high',
    date: 'Aug 12, 2026',
  },
  {
    id: 'sm-04',
    from: 'Amit Kumar',
    email: 'amit.kumar@yahoo.in',
    channel: 'phone',
    subject: 'Provider onboarding documents',
    body: 'I submitted my electrical contractor licence on Jul 30 but KYC still shows under review. Can you expedite?',
    status: 'replied',
    priority: 'normal',
    date: 'Aug 11, 2026',
    reply: 'Your licence was verified. KYC is now approved and your profile is live.',
  },
  {
    id: 'sm-05',
    from: 'Maya Rai',
    email: 'maya.rai@gmail.com',
    channel: 'email',
    subject: 'Wrong service city listed on profile',
    body: 'My saloon profile shows Pokhara as a service city but I only work in Kathmandu. Please remove Pokhara.',
    status: 'resolved',
    priority: 'normal',
    date: 'Aug 09, 2026',
    reply: 'Pokhara has been removed from your service cities. Your listing is now Kathmandu-only.',
  },
  {
    id: 'sm-06',
    from: 'Ravi Shinde',
    email: 'ravi.shinde@hotmail.com',
    channel: 'in_app',
    subject: 'Booking reminder emails not arriving',
    body: 'I stopped receiving booking confirmation and reminder emails about two weeks ago.',
    status: 'open',
    priority: 'normal',
    date: 'Aug 08, 2026',
  },
  {
    id: 'sm-07',
    from: 'Hari Bahadur',
    email: 'hari.bahadur@gmail.com',
    channel: 'chat',
    subject: 'Feature request: bulk rate card editor',
    body: 'Would be great if we could edit rates for all services in one screen instead of one by one.',
    status: 'replied',
    priority: 'low',
    date: 'Aug 06, 2026',
    reply: 'Thanks for the suggestion — this is on the roadmap for the Q4 provider tools release.',
  },
  {
    id: 'sm-08',
    from: 'Laxmi Tamang',
    email: 'laxmi.tamang@gmail.com',
    channel: 'email',
    subject: 'Trial plan upgrade help',
    body: 'I am on the Silver trial and want to upgrade to Golden before the trial ends. How do I keep my data?',
    status: 'resolved',
    priority: 'low',
    date: 'Aug 05, 2026',
    reply: 'Upgrading keeps all your data. Go to Billing → Change plan and select Golden — the proration is automatic.',
  },
]

export interface FaqItem {
  q: string
  a: string
  category: 'Payments' | 'Bookings' | 'Providers' | 'Account'
}

export const faqs: FaqItem[] = [
  { q: 'When do provider payouts get processed?', a: 'Payouts run every Thursday for the confirmed transactions of the previous week. Payments reach the registered bank account within 1–2 business days.', category: 'Payments' },
  { q: 'What are the platform commission rates?', a: 'Commission is set by your plan tier, from 4% on Diamond down to 15% on Free. You can see your exact rate on the Packages & Tiers page.', category: 'Payments' },
  { q: 'How are refunds for cancelled bookings handled?', a: 'Full refunds are issued straight to the original payment method within 48 hours of cancellation. Refund receipts are emailed automatically.', category: 'Bookings' },
  { q: 'Can I change my service cities after onboarding?', a: 'Yes — visit Profile → Service areas. City limits apply per plan (Free: 1 city, up to unlimited on Diamond).', category: 'Providers' },
  { q: 'How do I reset my password or enable 2FA?', a: 'Go to Your account → Security. Password resets are also offered on the login screen, and 2FA is enforced for admin and finance roles.', category: 'Account' },
  { q: 'What happens when my subscription trial ends?', a: 'You convert to the Free plan automatically unless you upgrade. Your data, reviews and history are preserved.', category: 'Account' },
]

export interface HelpArticle {
  id: string
  title: string
  category: string
  reads: number
  updated: string
}

export const helpArticles: HelpArticle[] = [
  { id: 'art-01', title: 'Getting started with Sewa Direct for providers', category: 'Onboarding', reads: 12840, updated: 'Aug 02, 2026' },
  { id: 'art-02', title: 'Understanding payout cycles and commission', category: 'Finance', reads: 9621, updated: 'Jul 28, 2026' },
  { id: 'art-03', title: 'How bookings and instant confirmations work', category: 'Bookings', reads: 8847, updated: 'Jul 20, 2026' },
  { id: 'art-04', title: 'KYC verification: documents and timelines', category: 'Trust & Safety', reads: 7312, updated: 'Jul 15, 2026' },
  { id: 'art-05', title: 'Managing reviews and dispute responses', category: 'Trust & Safety', reads: 5340, updated: 'Jun 30, 2026' },
  { id: 'art-06', title: 'Setting up B2B contracts for enterprises', category: 'Enterprise', reads: 2104, updated: 'Jun 18, 2026' },
]

export const supportChannels = [
  { id: 'email', label: 'Support email', value: 'support@sewadirect.app', description: 'Replies within 24 hours' },
  { id: 'chat', label: 'Live chat', value: 'Available 10:00 – 22:00 IST/NPT', description: 'Average wait under 2 minutes' },
  { id: 'phone', label: 'Support hotline', value: '+977-1-4000000 / +91-80-4000-0000', description: 'Mon – Sat, 9:00 – 19:00' },
  { id: 'help', label: 'Help centre', value: 'help.sewadirect.app', description: 'Guides, FAQs and API docs' },
]