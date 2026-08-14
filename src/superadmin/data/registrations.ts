import type { PackageAdmin, PackageMember, PlanTier } from '@/common/types'
import type { RegistrationRequest, RegistrationRole } from '@/common/types/registration'

const STORAGE_KEY = 'sewa-direct:reg-requests'
const EXTRAS_KEY = 'sewa-direct:members-extras'
const ADMIN_EXTRAS_KEY = 'sewa-direct:package-admins-extras'

const seeds: RegistrationRequest[] = [
  { id: 'reg-001', name: 'Rohit Malhotra', email: 'rohit@delhicityops.in', phone: '+91 98xxx 11223', role: 'Admin', countryCode: 'in', country: 'India', state: 'Delhi', city: 'New Delhi', package: 'Golden', status: 'pending', requestedAt: 'Aug 12, 2026 14:33' },
  { id: 'reg-002', name: 'Sagar Joshi', email: 'sagar.j@gmail.com', phone: '+977 98xxx 44556', role: 'Provider', countryCode: 'np', country: 'Nepal', state: 'Bagmati', city: 'Kathmandu', package: 'Bronze', status: 'pending', requestedAt: 'Aug 12, 2026 18:10' },
  { id: 'reg-003', name: 'CityCabs Mumbai', email: 'ops@citycabs.in', phone: '+91 98xxx 77889', role: 'Business', countryCode: 'in', country: 'India', state: 'Maharashtra', city: 'Mumbai', package: 'Diamond', status: 'pending', requestedAt: 'Aug 13, 2026 07:02' },
]

function safeParse<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function loadRegistrations(): RegistrationRequest[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === null) return seeds
  try {
    return JSON.parse(stored) as RegistrationRequest[]
  } catch {
    return seeds
  }
}

export function saveRegistrations(requests: RegistrationRequest[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
}

export function registrationsOfCountry(countryCode: string): RegistrationRequest[] {
  return loadRegistrations().filter((request) => request.countryCode === countryCode)
}

function nowStamp(): string {
  return new Date().toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function dateIso(offsetDays: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

function monthStamp(): string {
  return new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' })
}

export interface RegistrationDraft {
  name: string
  email: string
  phone: string
  role: RegistrationRole
  countryCode: 'np' | 'in'
  country: string
  state: string
  city: string
  package: string
}

export function addRegistration(draft: RegistrationDraft): RegistrationRequest {
  const request: RegistrationRequest = {
    id: `reg-${Date.now()}`,
    ...draft,
    status: 'pending',
    requestedAt: nowStamp(),
  }
  saveRegistrations([...loadRegistrations(), request])
  return request
}

function placeOf(request: RegistrationRequest): string {
  return `${request.city}, ${request.country}`
}

function provisionMember(request: RegistrationRequest) {
  const member: PackageMember = {
    id: `rm-${request.id}`,
    name: request.name,
    type: request.role === 'Business' ? 'Business' : 'Provider',
    place: placeOf(request),
    package: request.package as PlanTier,
    status: 'trial',
    joined: monthStamp(),
    startedAt: dateIso(0),
    expiresAt: dateIso(30),
    graceUntil: dateIso(37),
    lastPaymentAt: '—',
    autoRenew: false,
    nextBilling: 'Trial — 30 days',
    amount: 0,
    bookings: 0,
    spend: 0,
    autoWarning: true,
  }
  const extras = safeParse<PackageMember[]>(EXTRAS_KEY, [])
  localStorage.setItem(EXTRAS_KEY, JSON.stringify([...extras.filter((m) => m.id !== member.id), member]))
}

function provisionAdmin(request: RegistrationRequest) {
  const admin: PackageAdmin = {
    id: `ra-${request.id}`,
    name: request.name,
    email: request.email,
    package: request.package as PlanTier,
    place: placeOf(request),
    permissions: ['Members', 'Bookings', 'Finance'],
    status: 'active',
    lastActive: 'Just now',
  }
  const extras = safeParse<PackageAdmin[]>(ADMIN_EXTRAS_KEY, [])
  localStorage.setItem(ADMIN_EXTRAS_KEY, JSON.stringify([...extras.filter((a) => a.id !== admin.id), admin]))
}

export function decideRequest(requestId: string, decision: 'approved' | 'rejected', decidedBy = 'Mr. SKM') {
  const current = loadRegistrations()
  const original = current.find((request) => request.id === requestId)
  if (!original || original.status !== 'pending') return
  const requests = current.map((request) =>
    request.id === requestId
      ? { ...request, status: decision, decidedAt: nowStamp(), decidedBy }
      : request,
  )
  saveRegistrations(requests)
  if (decision === 'approved') {
    if (original.role === 'Admin') {
      provisionAdmin(original)
    } else {
      provisionMember(original)
    }
  }
}

export function deleteRegistration(requestId: string) {
  saveRegistrations(loadRegistrations().filter((request) => request.id !== requestId))
}

export function loadMemberExtras(): PackageMember[] {
  return safeParse<PackageMember[]>(EXTRAS_KEY, [])
}

export function loadAdminExtras(): PackageAdmin[] {
  return safeParse<PackageAdmin[]>(ADMIN_EXTRAS_KEY, [])
}
