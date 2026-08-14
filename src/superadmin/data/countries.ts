import type { CountryDashboard } from '@/common/types'
import type { AdminUser } from '@/common/types/people'
import type { Booking } from '@/common/types/marketplace'
import type { Customer, Provider } from '@/common/types/people'
import type { PackageMember } from '@/common/types/finance'
import { providers, customers } from './people'
import { allAdmins } from './admins'
import { bookings } from './bookings'
import { packageMembers } from './packages'
import { loadMemberExtras } from './registrations'

export const countryDashboards: Record<string, CountryDashboard> = {
  np: {
    code: 'np',
    name: 'Nepal',
    flag: '🇳🇵',
    currency: 'NPR',
    symbol: 'रू',
    countryAdmin: 'Prakash Karki',
    metrics: [
      { key: 'revenue', label: 'Gross Revenue (NPR)', value: 18420000, delta: 15.2, trend: 'up', format: 'currency', currencySymbol: 'रू' },
      { key: 'bookings', label: 'Bookings (MTD)', value: 1410, delta: 11.4, trend: 'up', format: 'number' },
      { key: 'providers', label: 'Verified Providers', value: 1240, delta: 7.9, trend: 'up', format: 'number' },
      { key: 'subscribers', label: 'Active Subscribers', value: 620, delta: -2.1, trend: 'down', format: 'number' },
    ],
    revenueTrend: [
      { label: 'Sep', value: 980000 },
      { label: 'Oct', value: 1120000 },
      { label: 'Nov', value: 1050000 },
      { label: 'Dec', value: 1310000 },
      { label: 'Jan', value: 1440000 },
      { label: 'Feb', value: 1390000 },
      { label: 'Mar', value: 1520000 },
      { label: 'Apr', value: 1480000 },
      { label: 'May', value: 1610000 },
      { label: 'Jun', value: 1690000 },
      { label: 'Jul', value: 1730000 },
      { label: 'Aug', value: 1842000 },
    ],
    bookingsByCity: [
      { label: 'Kathmandu', value: 620, color: '#3d6bf0' },
      { label: 'Pokhara', value: 310, color: '#22c55e' },
      { label: 'Butwal', value: 330, color: '#f59e0b' },
      { label: 'Biratnagar', value: 180, color: '#8b5cf6' },
      { label: 'Lalitpur', value: 110, color: '#0ea5e9' },
    ],
    revenueByCategory: [
      { label: 'Home Services', value: 35, color: '#3d6bf0' },
      { label: 'Domestic Help', value: 25, color: '#22c55e' },
      { label: 'Electrical', value: 18, color: '#f59e0b' },
      { label: 'Construction', value: 12, color: '#8b5cf6' },
      { label: 'Others', value: 10, color: '#9ca1a6' },
    ],
  },
  in: {
    code: 'in',
    name: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    symbol: '₹',
    countryAdmin: 'Neha Kapoor',
    metrics: [
      { key: 'revenue', label: 'Gross Revenue (INR)', value: 41800000, delta: 12.8, trend: 'up', format: 'currency', currencySymbol: '₹' },
      { key: 'bookings', label: 'Bookings (MTD)', value: 1830, delta: 7.6, trend: 'up', format: 'number' },
      { key: 'providers', label: 'Verified Providers', value: 2310, delta: 5.4, trend: 'up', format: 'number' },
      { key: 'subscribers', label: 'Active Subscribers', value: 1120, delta: 4.9, trend: 'up', format: 'number' },
    ],
    revenueTrend: [
      { label: 'Sep', value: 2200000 },
      { label: 'Oct', value: 2480000 },
      { label: 'Nov', value: 2310000 },
      { label: 'Dec', value: 2740000 },
      { label: 'Jan', value: 2960000 },
      { label: 'Feb', value: 2810000 },
      { label: 'Mar', value: 3180000 },
      { label: 'Apr', value: 3050000 },
      { label: 'May', value: 3390000 },
      { label: 'Jun', value: 3560000 },
      { label: 'Jul', value: 3710000 },
      { label: 'Aug', value: 4180000 },
    ],
    bookingsByCity: [
      { label: 'New Delhi', value: 540, color: '#3d6bf0' },
      { label: 'Mumbai', value: 460, color: '#22c55e' },
      { label: 'Bengaluru', value: 430, color: '#f59e0b' },
      { label: 'Lucknow', value: 480, color: '#8b5cf6' },
      { label: 'Pune', value: 300, color: '#0ea5e9' },
    ],
    revenueByCategory: [
      { label: 'Home Services', value: 30, color: '#3d6bf0' },
      { label: 'Electrical', value: 22, color: '#f59e0b' },
      { label: 'Construction', value: 18, color: '#8b5cf6' },
      { label: 'Vehicles', value: 12, color: '#22c55e' },
      { label: 'Others', value: 18, color: '#9ca1a6' },
    ],
  },
}

export function providersOfCountry(country: string): Provider[] {
  return providers.filter((provider) => provider.country === country)
}

export function customersOfCountry(country: string): Customer[] {
  return customers.filter((customer) => customer.country === country)
}

export function bookingsOfCountry(country: string): Booking[] {
  return bookings.filter((booking) => booking.country === country)
}

export function subscribersOfCountry(country: string): PackageMember[] {
  return [...packageMembers, ...loadMemberExtras()].filter(
    (member) => member.place.split(', ').pop() === country,
  )
}

const countryScopes: Record<string, string[]> = {
  Nepal: ['Nepal', 'Bagmati', 'Gandaki', 'Koshi', 'Lumbini', 'Kathmandu', 'Lalitpur', 'Pokhara', 'Bhaktapur', 'Biratnagar', 'Butwal'],
  India: ['India', 'Maharashtra', 'Delhi', 'Karnataka', 'Uttar Pradesh', 'Mumbai', 'Bengaluru', 'New Delhi', 'Pune', 'Lucknow'],
}

export function adminsOfCountry(country: string): AdminUser[] {
  const code = country === 'Nepal' ? 'np' : country === 'India' ? 'in' : undefined
  const scopes = countryScopes[country] ?? []
  return allAdmins().filter(
    (admin) =>
      scopes.includes(admin.scope) ||
      admin.scope.endsWith(`, ${country}`) ||
      (code !== undefined && admin.countryCode === code),
  )
}