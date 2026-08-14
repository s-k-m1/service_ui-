import type { ServiceCategory, ServiceFinanceRow, ServiceFinanceSummary, ServiceItem } from '@/common/types/services'
import type { BarDatum, Booking, Customer, Provider, SeriesPoint } from '@/common/types'
import { providers } from './people'
import { bookings } from './bookings'
import { customers } from './people'
import { geoCities, geoDistricts, geoStates } from './geo'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const stateCountry: Record<string, 'Nepal' | 'India'> = Object.fromEntries(
  geoStates.map((state) => [state.id, state.countryId === 'np' ? 'Nepal' : 'India']),
)
const districtCountry: Record<string, 'Nepal' | 'India'> = Object.fromEntries(
  geoDistricts.map((district) => [district.id, stateCountry[district.stateId]]),
)

export const serviceCategories: ServiceCategory[] = [
  { id: 'home', name: 'Home Services', icon: '🏠', services: 12, providers: 480, status: 'active' },
  { id: 'electrical', name: 'Electrical & Appliances', icon: '⚡', services: 8, providers: 360, status: 'active' },
  { id: 'domestic', name: 'Domestic Help', icon: '🧹', services: 6, providers: 520, status: 'active' },
  { id: 'vehicles', name: 'Vehicles', icon: '🚗', services: 5, providers: 290, status: 'active' },
  { id: 'construction', name: 'Construction & Painting', icon: '🧱', services: 9, providers: 410, status: 'active' },
  { id: 'tech', name: 'Technology & Repair', icon: '💻', services: 7, providers: 240, status: 'active' },
  { id: 'moving', name: 'Moving & Relocation', icon: '📦', services: 4, providers: 130, status: 'active' },
  { id: 'beauty', name: 'Beauty & Salon', icon: '💇', services: 6, providers: 120, status: 'active' },
]

export const services: ServiceItem[] = [
  { id: 'svc-01', slug: 'pipe-repair', categoryId: 'home', name: 'Pipe Repair', description: 'Leak fixes, tap installation and full pipe fitting for homes and offices.', color: '#3d6bf0', pricingTypes: ['fixed', 'quote'], basePrice: 800, perCountry: { np: { basePrice: 800, currency: 'NPR', status: 'active' }, in: { basePrice: 700, currency: 'INR', status: 'active' } }, providers: 120, jobs: 1420, revenue: 1860000, rating: 4.7, cityPricing: true, status: 'active' },
  { id: 'svc-02', slug: 'leak-fixing', categoryId: 'home', name: 'Leak Fixing', description: 'Detection and repair of water, gas and roof leaks with warranty.', color: '#0ea5e9', pricingTypes: ['fixed', 'emergency'], basePrice: 600, perCountry: { np: { basePrice: 600, currency: 'NPR', status: 'active' }, in: { basePrice: 550, currency: 'INR', status: 'active' } }, providers: 90, jobs: 980, revenue: 1120000, rating: 4.5, cityPricing: true, status: 'active' },
  { id: 'svc-03', slug: 'bathroom-fitting', categoryId: 'home', name: 'Bathroom Fitting', description: 'Complete bathroom fixtures — showers, basins, commodes and taps.', color: '#8b5cf6', pricingTypes: ['quote'], basePrice: 2500, perCountry: { np: { basePrice: 2500, currency: 'NPR', status: 'active' }, in: { basePrice: 2200, currency: 'INR', status: 'active' } }, providers: 75, jobs: 540, revenue: 1740000, rating: 4.6, cityPricing: false, status: 'active' },
  { id: 'svc-04', slug: 'wiring-fitting', categoryId: 'electrical', name: 'Wiring & Fitting', description: 'Home and office wiring, switches, MCB panels and fittings.', color: '#f59e0b', pricingTypes: ['hourly', 'quote'], basePrice: 500, perCountry: { np: { basePrice: 500, currency: 'NPR', status: 'active' }, in: { basePrice: 450, currency: 'INR', status: 'active' } }, providers: 140, jobs: 1680, revenue: 2140000, rating: 4.4, cityPricing: true, status: 'active' },
  { id: 'svc-05', slug: 'ac-repair', categoryId: 'electrical', name: 'AC Repair', description: 'Cooling issues, gas refill, servicing and installation of AC units.', color: '#22c55e', pricingTypes: ['fixed', 'emergency'], basePrice: 1200, perCountry: { np: { basePrice: 1200, currency: 'NPR', status: 'active' }, in: { basePrice: 1100, currency: 'INR', status: 'active' } }, providers: 85, jobs: 1320, revenue: 2620000, rating: 4.6, cityPricing: true, status: 'active' },
  { id: 'svc-06', slug: 'washing-machine-repair', categoryId: 'electrical', name: 'Washing Machine Repair', description: 'Drum, motor and drainage repairs for all major brands.', color: '#06b6d4', pricingTypes: ['fixed'], basePrice: 700, perCountry: { np: { basePrice: 700, currency: 'NPR', status: 'active' }, in: { basePrice: 650, currency: 'INR', status: 'disabled' } }, providers: 95, jobs: 760, revenue: 960000, rating: 4.3, cityPricing: true, status: 'active' },
  { id: 'svc-07', slug: 'house-cleaning', categoryId: 'domestic', name: 'House Cleaning', description: 'Deep cleaning, dusting, mopping and sanitisation packages.', color: '#14b8a6', pricingTypes: ['hourly', 'daily'], basePrice: 400, perCountry: { np: { basePrice: 400, currency: 'NPR', status: 'active' }, in: { basePrice: 350, currency: 'INR', status: 'active' } }, providers: 210, jobs: 2960, revenue: 2280000, rating: 4.8, cityPricing: false, status: 'active' },
  { id: 'svc-08', slug: 'full-time-maid', categoryId: 'domestic', name: 'Full-Time Maid', description: 'Verified full-time house help with background checks and contracts.', color: '#f43f5e', pricingTypes: ['daily', 'quote'], basePrice: 12000, perCountry: { np: { basePrice: 12000, currency: 'NPR', status: 'active' }, in: { basePrice: 11000, currency: 'INR', status: 'active' } }, providers: 180, jobs: 1150, revenue: 23100000, rating: 4.5, cityPricing: false, status: 'active' },
  { id: 'svc-09', slug: 'car-wash', categoryId: 'vehicles', name: 'Car Wash', description: 'Exterior wash, interior detailing and polishing at home or shop.', color: '#6366f1', pricingTypes: ['fixed', 'per_unit'], basePrice: 600, perCountry: { np: { basePrice: 600, currency: 'NPR', status: 'active' }, in: { basePrice: 500, currency: 'INR', status: 'active' } }, providers: 95, jobs: 2100, revenue: 1540000, rating: 4.6, cityPricing: true, status: 'active' },
  { id: 'svc-10', slug: 'painting', categoryId: 'construction', name: 'Painting', description: 'Interior and exterior painting, putty and texture services.', color: '#eab308', pricingTypes: ['per_unit', 'quote'], basePrice: 80, perCountry: { np: { basePrice: 80, currency: 'NPR', status: 'active' }, in: { basePrice: 70, currency: 'INR', status: 'active' } }, providers: 160, jobs: 1880, revenue: 3420000, rating: 4.4, cityPricing: true, status: 'active' },
  { id: 'svc-11', slug: 'mason-work', categoryId: 'construction', name: 'Mason Work', description: 'Wall construction, tiling, plastering and small civil works.', color: '#d97706', pricingTypes: ['daily', 'quote'], basePrice: 900, perCountry: { np: { basePrice: 900, currency: 'NPR', status: 'active' }, in: { basePrice: 850, currency: 'INR', status: 'active' } }, providers: 200, jobs: 1240, revenue: 2860000, rating: 4.3, cityPricing: false, status: 'active' },
  { id: 'svc-12', slug: 'computer-repair', categoryId: 'tech', name: 'Computer Repair', description: 'Laptop and desktop repair, data recovery and servicing.', color: '#10b981', pricingTypes: ['fixed', 'quote'], basePrice: 1000, perCountry: { np: { basePrice: 1000, currency: 'NPR', status: 'active' }, in: { basePrice: 900, currency: 'INR', status: 'active' } }, providers: 90, jobs: 850, revenue: 1210000, rating: 4.7, cityPricing: false, status: 'active' },
  { id: 'svc-13', slug: 'packing-moving', categoryId: 'moving', name: 'Packing & Moving', description: 'Home and office relocation with packing, loading and transport.', color: '#f97316', pricingTypes: ['quote'], basePrice: 3500, perCountry: { np: { basePrice: 3500, currency: 'NPR', status: 'active' }, in: { basePrice: 3200, currency: 'INR', status: 'active' } }, providers: 60, jobs: 430, revenue: 2180000, rating: 4.5, cityPricing: true, status: 'active' },
  { id: 'svc-14', slug: 'salon-at-home', categoryId: 'beauty', name: 'Salon at Home', description: 'Hair, makeup, skincare and mehndi services at your doorstep.', color: '#ec4899', pricingTypes: ['fixed', 'per_unit'], basePrice: 500, perCountry: { np: { basePrice: 500, currency: 'NPR', status: 'active' }, in: { basePrice: 450, currency: 'INR', status: 'active' } }, providers: 70, jobs: 1120, revenue: 980000, rating: 4.6, cityPricing: true, status: 'active' },
]

const STORAGE_KEY = 'sewa-direct:services'

export function loadServices(): ServiceItem[] {
  if (typeof localStorage === 'undefined') return services
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as ServiceItem[]
    return [...services, ...saved.filter((item) => !services.some((base) => base.id === item.id))]
  } catch {
    return services
  }
}

export function saveService(item: ServiceItem) {
  const current = loadServices()
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, item]))
}

export function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function servicesOf(categoryId: string): ServiceItem[] {
  return loadServices().filter((service) => service.categoryId === categoryId)
}

export function serviceBySlug(slug: string): ServiceItem | undefined {
  return loadServices().find((service) => service.slug === slug)
}

export function servicesOfCountry(country: 'np' | 'in'): ServiceItem[] {
  return loadServices().filter((service) => service.perCountry[country]?.status === 'active')
}

const categoryNames: Record<string, string> = {
  home: 'Home Services',
  electrical: 'Electrical & Appliances',
  domestic: 'Domestic Help',
  vehicles: 'Vehicles',
  construction: 'Construction & Painting',
  tech: 'Technology & Repair',
  moving: 'Moving & Relocation',
  beauty: 'Beauty & Salon',
}

export function providersOfService(service: ServiceItem, country?: string): Provider[] {
  const name = categoryNames[service.categoryId]
  return providers.filter((provider) => provider.category === name && (!country || provider.country === country))
}

export function bookingsOfService(service: ServiceItem, country?: string): Booking[] {
  return bookings.filter((booking) => booking.service === service.name && (!country || booking.country === country))
}

export function customersOfService(service: ServiceItem, country?: string): Customer[] {
  const names = new Set(bookingsOfService(service, country).map((booking) => booking.customer))
  return customers.filter((customer) => names.has(customer.name))
}

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function serviceRevenueTrend(service: ServiceItem, months = 12): SeriesPoint[] {
  const random = seeded(hashSeed(service.id))
  const weights = Array.from({ length: months }, () => 0.5 + random())
  const sum = weights.reduce((total, weight) => total + weight, 0)
  const startIndex = 12 - months
  return weights.map((weight, index) => ({
    label: MONTHS[(startIndex + index) % 12],
    value: Math.round((service.revenue * weight) / sum),
  }))
}

export function serviceBookingsByCity(service: ServiceItem, country?: string): BarDatum[] {
  const random = seeded(hashSeed(service.slug))
  const cities = country ? geoCities.filter((city) => districtCountry[city.districtId] === country) : geoCities
  const pool = cities.length > 0 ? cities : geoCities
  return pool.map((city) => ({
    label: city.name.length > 6 ? city.name.slice(0, 6) : city.name,
    value: Math.max(1, Math.round((city.providers / pool.reduce((sum, c) => sum + c.providers, 0)) * service.jobs * (0.5 + random() * 0.5))),
  }))
}

export function serviceFinanceSummary(service: ServiceItem, commissionRate = 0.12): ServiceFinanceSummary {
  const commission = Math.round(service.revenue * commissionRate)
  return {
    revenue: service.revenue,
    commission,
    payout: service.revenue - commission,
    refunds: Math.round(service.revenue * 0.015),
    avgTicket: service.jobs > 0 ? Math.round(service.revenue / service.jobs) : 0,
  }
}

export function serviceFinanceRows(service: ServiceItem, scopeCountry?: string): ServiceFinanceRow[] {
  const summary = serviceFinanceSummary(service)
  const random = seeded(hashSeed(service.id) ^ 0x9e3779b9)
  const now = new Date()
  const days = Array.from({ length: 10 }, () => Math.floor(random() * 30))
  const rows: ServiceFinanceRow[] = []

  days.forEach((day, index) => {
    const monthIndex = ((now.getMonth() - 1) % 12 + 12) % 12
    const date = `${String((day || 1) % 28).padStart(2, '0')} ${MONTHS[monthIndex]}`
    const amount =
      summary.revenue / 10 / (index % 2 === 0 ? 1 : 3) +
      Math.floor(random() * Math.max(100, summary.avgTicket / 2))
    rows.push(
      {
        id: `svc-txn-${service.id}-${index}-a`,
        ref: `PAY-${String(90000 + index * 137)}`,
        date,
        type: 'booking_payment',
        description: `${service.name} booking payment`,
        account: scopeCountry === 'Nepal' ? 'eSewa · Khalti' : 'Razorpay · UPI',
        amount: Math.round(amount),
        status: random() > 0.85 ? 'pending' : 'success',
      },
      {
        id: `svc-txn-${service.id}-${index}-b`,
        ref: `COM-${String(70000 + index * 91)}`,
        date,
        type: 'commission',
        description: `Platform commission — ${service.name}`,
        account: 'Sewa Direct treasury',
        amount: -Math.round(amount * 0.12),
        status: 'success',
      },
      {
        id: `svc-txn-${service.id}-${index}-c`,
        ref: `WDL-${String(50000 + index * 53)}`,
        date,
        type: 'payout',
        description: `Provider payout batch — ${service.name}`,
        account: scopeCountry === 'Nepal' ? 'Provider bank (NPR)' : 'Provider bank (INR)',
        amount: -Math.round(amount * 0.85),
        status: random() > 0.9 ? 'failed' : 'success',
      },
    )
  })

  if (summary.refunds > 0) {
    rows.push({
      id: `svc-txn-${service.id}-refund`,
      ref: `REF-${service.id.slice(-4)}`,
      date: `${MONTHS[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}`,
      type: 'refund',
      description: `Refund — ${service.name} dispute`,
      account: 'Customer refund',
      amount: -summary.refunds / 2,
      status: 'success',
    })
  }

  return rows
}
