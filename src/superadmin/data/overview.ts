import type { BarDatum, DonutDatum, Metric, SeriesPoint } from '@/common/types'

export const overviewMetrics: Metric[] = [
  { key: 'revenue', label: 'Gross Revenue', value: 428450, delta: 14.2, trend: 'up', format: 'currency' },
  { key: 'bookings', label: 'Bookings (MTD)', value: 3240, delta: 9.6, trend: 'up', format: 'number' },
  { key: 'providers', label: 'Verified Providers', value: 2450, delta: 6.8, trend: 'up', format: 'number' },
  { key: 'subscribers', label: 'Active Subscribers', value: 1180, delta: -1.4, trend: 'down', format: 'number' },
]

export const bookingsTrend: SeriesPoint[] = [
  { label: 'Sep', value: 1420 },
  { label: 'Oct', value: 1680 },
  { label: 'Nov', value: 1540 },
  { label: 'Dec', value: 2050 },
  { label: 'Jan', value: 2290 },
  { label: 'Feb', value: 2140 },
  { label: 'Mar', value: 2610 },
  { label: 'Apr', value: 2480 },
  { label: 'May', value: 2870 },
  { label: 'Jun', value: 3020 },
  { label: 'Jul', value: 2940 },
  { label: 'Aug', value: 3240 },
]

export const regionBookings: BarDatum[] = [
  { label: 'Kathmandu', value: 620, color: '#3d6bf0' },
  { label: 'New Delhi', value: 540, color: '#22c55e' },
  { label: 'Mumbai', value: 480, color: '#f59e0b' },
  { label: 'Pokhara', value: 310, color: '#8b5cf6' },
  { label: 'Bengaluru', value: 380, color: '#0ea5e9' },
  { label: 'Lucknow', value: 250, color: '#ec4899' },
]

export const revenueByCategory: DonutDatum[] = [
  { label: 'Home Services', value: 32, color: '#3d6bf0' },
  { label: 'Domestic Help', value: 22, color: '#22c55e' },
  { label: 'Electrical', value: 18, color: '#f59e0b' },
  { label: 'Construction', value: 14, color: '#8b5cf6' },
  { label: 'Others', value: 14, color: '#94a3b8' },
]

export const kycSummary = {
  pending: 3,
  underReview: 2,
  verified: 2300,
  rejected: 38,
  suspended: 12,
}
