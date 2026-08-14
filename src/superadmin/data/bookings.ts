import type { Booking } from '@/common/types/marketplace'

export const bookings: Booking[] = [
  { id: 'bk-1042', customer: 'Priya Sharma', provider: 'Amit Kumar', service: 'AC Repair', category: 'Electrical & Appliances', city: 'New Delhi', country: 'India', type: 'emergency', status: 'paid', amount: 1400, scheduledAt: 'Today 14:00', createdAt: 'Aug 13, 2026' },
  { id: 'bk-1041', customer: 'Ramesh Adhikari', provider: 'Suresh Maharjan', service: 'Pipe Repair', category: 'Home Services', city: 'Kathmandu', country: 'Nepal', type: 'scheduled', status: 'started', amount: 950, scheduledAt: 'Today 10:00', createdAt: 'Aug 13, 2026' },
  { id: 'bk-1040', customer: 'Sneha Patel', provider: 'Vikram Joshi', service: 'Car Wash', category: 'Vehicles', city: 'Mumbai', country: 'India', type: 'instant', status: 'reviewed', amount: 700, scheduledAt: 'Yesterday', createdAt: 'Aug 12, 2026' },
  { id: 'bk-1039', customer: 'Bibek Gurung', provider: 'Laxmi Tamang', service: 'House Cleaning', category: 'Domestic Help', city: 'Pokhara', country: 'Nepal', type: 'recurring', status: 'matching', amount: 1200, scheduledAt: 'Tomorrow 09:00', createdAt: 'Aug 12, 2026' },
  { id: 'bk-1038', customer: 'Anita Verma', provider: '', service: 'Painting', category: 'Construction & Painting', city: 'Bengaluru', country: 'India', type: 'quote', status: 'requested', amount: 0, scheduledAt: 'Awaiting quotes', createdAt: 'Aug 11, 2026' },
  { id: 'bk-1037', customer: 'Rahul Singh', provider: 'Ravi Shinde', service: 'Mason Work', category: 'Construction & Painting', city: 'Lucknow', country: 'India', type: 'scheduled', status: 'accepted', amount: 4500, scheduledAt: 'Aug 15, 2026', createdAt: 'Aug 11, 2026' },
  { id: 'bk-1036', customer: 'Kiran Thapa', provider: 'Hari Bahadur', service: 'Packing & Moving', category: 'Moving & Relocation', city: 'Biratnagar', country: 'Nepal', type: 'quote', status: 'confirmed', amount: 8000, scheduledAt: 'Aug 18, 2026', createdAt: 'Aug 09, 2026' },
  { id: 'bk-1035', customer: 'Priya Sharma', provider: 'Suresh Maharjan', service: 'Bathroom Fitting', category: 'Home Services', city: 'Kathmandu', country: 'Nepal', type: 'quote', status: 'cancelled', amount: 2500, scheduledAt: 'Cancelled', createdAt: 'Aug 07, 2026' },
  { id: 'bk-1034', customer: 'Sneha Patel', provider: 'Amit Kumar', service: 'Wiring & Fitting', category: 'Electrical & Appliances', city: 'Mumbai', country: 'India', type: 'scheduled', status: 'completed', amount: 1800, scheduledAt: 'Aug 06, 2026', createdAt: 'Aug 06, 2026' },
  { id: 'bk-1033', customer: 'Ramesh Adhikari', provider: 'Maya Rai', service: 'Salon at Home', category: 'Beauty & Salon', city: 'Kathmandu', country: 'Nepal', type: 'instant', status: 'on_way', amount: 900, scheduledAt: 'Today 16:00', createdAt: 'Aug 13, 2026' },
]
