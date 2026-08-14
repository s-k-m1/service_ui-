export type BookingStatus =
  | 'requested'
  | 'matching'
  | 'accepted'
  | 'on_way'
  | 'arrived'
  | 'started'
  | 'completed'
  | 'confirmed'
  | 'paid'
  | 'reviewed'
  | 'cancelled'

export type BookingType = 'instant' | 'scheduled' | 'recurring' | 'emergency' | 'quote'

export interface Booking {
  id: string
  customer: string
  provider: string
  service: string
  category: string
  city: string
  country: string
  type: BookingType
  status: BookingStatus
  amount: number
  scheduledAt: string
  createdAt: string
}
