import { bookings } from '@/superadmin/data/bookings'
import type { Booking } from '@/common/types'

const BOOKINGS_KEY = 'sewa-direct:customer-bookings'
const COUPONS_KEY = 'sewa-direct:customer-coupons'
const DRAWS_KEY = 'sewa-direct:customer-draws'

export interface CustomerCoupon {
  id: string
  code: string
  title: string
  discountType: 'percent' | 'gift'
  value: number
  source: 'milestone' | 'draw'
  status: 'unclaimed' | 'active' | 'used'
  wonAt: string
}

export interface DrawResult {
  id: string
  prize: string
  code: string
  wonAt: string
}

export const MILESTONES = [
  { at: 3, title: '3 services completed', reward: { title: '10% off your next service', code: 'LOYAL10', value: 10 } },
  { at: 6, title: '6 services completed', reward: { title: '15% off your next service', code: 'LOYAL15', value: 15 } },
  { at: 10, title: '10 services completed', reward: { title: 'Free service gift (up to Rs 1,500)', code: 'GIFT1500', value: 1500 } },
  { at: 15, title: '15 services completed', reward: { title: 'Mega lucky draw unlocked', code: 'DRAW30', value: 30 } },
]

const DRAW_POOL = [
  { prize: '5% discount coupon', code: 'DRAW5', value: 5 },
  { prize: '10% discount coupon', code: 'DRAW10', value: 10 },
  { prize: '20% discount coupon', code: 'DRAW20', value: 20 },
  { prize: 'Cashback voucher of Rs 500', code: 'CASH500', value: 500 },
  { prize: 'Free service gift (up to Rs 1,000)', code: 'GIFT1000', value: 1000 },
]

export function loadCustomerBookings(customer: string): Booking[] {
  const seed = bookings.filter((booking) => booking.customer === customer)
  try {
    const extra = JSON.parse(localStorage.getItem(BOOKINGS_KEY) ?? '[]') as Booking[]
    return [...extra, ...seed]
  } catch {
    return seed
  }
}

export function saveCustomerBooking(booking: Booking) {
  const all = loadCustomerBookings(booking.customer).filter((item) => item.id !== booking.id)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...all]))
}

export function completedCountOf(items: Booking[]): number {
  return items.filter((booking) => ['paid', 'completed', 'reviewed', 'confirmed'].includes(booking.status)).length
}

function readCoupons(): CustomerCoupon[] {
  try {
    return JSON.parse(localStorage.getItem(COUPONS_KEY) ?? '[]') as CustomerCoupon[]
  } catch {
    return []
  }
}

function writeCoupons(coupons: CustomerCoupon[]) {
  localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons))
}

export function couponProgressOf(customer: string, items: Booking[]): {
  coupons: CustomerCoupon[]
  draws: DrawResult[]
  completed: number
  next: (typeof MILESTONES)[number] | null
  pendingClaims: CustomerCoupon[]
} {
  const completed = completedCountOf(items)
  let coupons = readCoupons()
  const generated: CustomerCoupon[] = []
  for (const milestone of MILESTONES) {
    if (completed >= milestone.at && !coupons.some((coupon) => coupon.source === 'milestone' && coupon.id === `milestone-${milestone.at}`)) {
      generated.push({
        id: `milestone-${milestone.at}`,
        code: `${milestone.reward.code}-${customer.split(' ')[0].toUpperCase().slice(0, 3)}${milestone.at}`,
        title: milestone.reward.title,
        discountType: milestone.at === 10 ? 'gift' : 'percent',
        value: milestone.reward.value,
        source: 'milestone',
        status: 'unclaimed',
        wonAt: new Date().toISOString().slice(0, 10),
      })
    }
  }
  if (generated.length > 0) {
    coupons = [...coupons, ...generated]
    writeCoupons(coupons)
  }

  let draws: DrawResult[] = []
  try {
    draws = JSON.parse(localStorage.getItem(DRAWS_KEY) ?? '[]') as DrawResult[]
  } catch {
    draws = []
  }

  const next = MILESTONES.find((milestone) => milestone.at > completed) ?? null

  return { coupons, draws, completed, next, pendingClaims: coupons.filter((coupon) => coupon.status === 'unclaimed') }
}

export function claimCoupon(couponId: string) {
  const coupons = readCoupons().map((coupon) =>
    coupon.id === couponId ? { ...coupon, status: 'active' as const } : coupon,
  )
  writeCoupons(coupons)
}

export function activeCouponsOf(customer: string, items: Booking[]): CustomerCoupon[] {
  return couponProgressOf(customer, items).coupons.filter((coupon) => coupon.status === 'active')
}

export function drawGift(): DrawResult {
  const pick = DRAW_POOL[Math.floor(Math.random() * DRAW_POOL.length)]
  const result: DrawResult = {
    id: `draw-${Date.now()}`,
    prize: pick.prize,
    code: `${pick.code}-${Math.floor(100 + Math.random() * 900)}`,
    wonAt: new Date().toISOString().slice(0, 10),
  }
  try {
    const draws = JSON.parse(localStorage.getItem(DRAWS_KEY) ?? '[]') as DrawResult[]
    draws.unshift(result)
    localStorage.setItem(DRAWS_KEY, JSON.stringify(draws))
  } catch {
    localStorage.setItem(DRAWS_KEY, JSON.stringify([result]))
  }
  const coupon: CustomerCoupon = {
    id: `draw-${result.id}`,
    code: result.code,
    title: result.prize,
    discountType: pick.value >= 1000 ? 'gift' : 'percent',
    value: pick.value,
    source: 'draw',
    status: 'active',
    wonAt: result.wonAt,
  }
  writeCoupons([...readCoupons(), coupon])
  return result
}

export interface BillBreakdown {
  subtotal: number
  discount: number
  taxRate: number
  tax: number
  total: number
  currency: string
}

export function billOf(booking: Booking, country: 'Nepal' | 'India', coupon?: CustomerCoupon): BillBreakdown {
  const currency = country === 'India' ? 'INR' : 'NPR'
  const subtotal = booking.amount
  const discount = coupon
    ? coupon.discountType === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(subtotal, coupon.value)
    : 0
  const taxRate = country === 'India' ? 0.18 : 0.13
  const tax = Math.round((subtotal - discount) * taxRate)
  return { subtotal, discount, taxRate, tax, total: subtotal - discount + tax, currency }
}

export function billNumber(booking: Booking): string {
  return `INV-${booking.id.replace('bk-', '').toUpperCase()}`
}
