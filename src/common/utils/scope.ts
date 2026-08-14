import { geoDistricts, geoCities, geoStates } from '@/superadmin/data/geo'

const countryNameOfCode: Record<string, 'Nepal' | 'India'> = { np: 'Nepal', in: 'India' }

const stateCountry: Record<string, 'Nepal' | 'India'> = Object.fromEntries(
  geoStates.map((state) => [state.id, countryNameOfCode[state.countryId]]),
)
const districtCountry: Record<string, 'Nepal' | 'India'> = Object.fromEntries(
  geoDistricts.map((district) => [district.id, stateCountry[district.stateId]]),
)

const geoIndex: Record<string, 'Nepal' | 'India'> = (() => {
  const index: Record<string, 'Nepal' | 'India'> = {}
  for (const state of geoStates) index[state.name.toLowerCase()] = stateCountry[state.id]
  for (const district of geoDistricts) index[district.name.toLowerCase()] = districtCountry[district.id]
  for (const city of geoCities) index[city.name.toLowerCase()] = districtCountry[city.districtId]
  return index
})()

export function scopeCountryOf(scope: string): 'Nepal' | 'India' | null {
  if (!scope || scope === 'Global') return null
  const normalized = scope.toLowerCase()
  if (normalized === 'nepal') return 'Nepal'
  if (normalized === 'india') return 'India'
  return geoIndex[normalized] ?? null
}

export function scopeMatchesCountry(scope: string, country: 'Nepal' | 'India'): boolean {
  return scopeCountryOf(scope) === country
}

export function filterByCountry<T extends { country?: string }>(
  rows: T[],
  country: 'Nepal' | 'India' | null,
): T[] {
  return country ? rows.filter((row) => row.country === country) : rows
}
