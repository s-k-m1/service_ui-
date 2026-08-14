export type RegistrationRole = 'Provider' | 'Business' | 'Admin'

export type RegistrationStatus = 'pending' | 'approved' | 'rejected'

export interface RegistrationRequest {
  id: string
  name: string
  email: string
  phone: string
  role: RegistrationRole
  countryCode: 'np' | 'in'
  country: string
  state: string
  city: string
  package: string
  status: RegistrationStatus
  requestedAt: string
  decidedAt?: string
  decidedBy?: string
}
