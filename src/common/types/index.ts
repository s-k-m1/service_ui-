export interface Metric {
  key: string
  label: string
  value: number
  delta: number
  trend: 'up' | 'down'
  format?: 'number' | 'currency' | 'percent'
  currencySymbol?: string
  compact?: boolean
}

export interface SeriesPoint {
  label: string
  value: number
}

export interface BarDatum {
  label: string
  value: number
  color?: string
}

export interface DonutDatum {
  label: string
  value: number
  color: string
}

export interface CountryDashboard {
  code: string
  name: string
  flag: string
  currency: string
  symbol: string
  countryAdmin: string
  metrics: Metric[]
  revenueTrend: SeriesPoint[]
  bookingsByCity: BarDatum[]
  revenueByCategory: DonutDatum[]
}

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export interface TableColumn<T> {
  key: string
  header: string
  render?: (row: T) => React.ReactNode
  align?: 'left' | 'right' | 'center'
}

export interface NavItem {
  label: string
  to: string
  icon: React.ReactNode
  badge?: string
  end?: boolean
}

export interface NavSection {
  title: string
  items: NavItem[]
}

export type PlanTier = 'Free' | 'Bronze' | 'Silver' | 'Golden' | 'Platinum' | 'Diamond'

export * from './geo'
export * from './services'
export * from './people'
export * from './marketplace'
export * from './finance'
export * from './ops'
