import type { Country, GeoCity, GeoDistrict, GeoState } from '@/common/types/geo'

export const countries: Country[] = [
  { id: 'np', name: 'Nepal', code: 'NP', currency: 'NPR', states: 4, cities: 12, providers: 1240, status: 'active' },
  { id: 'in', name: 'India', code: 'IN', currency: 'INR', states: 4, cities: 9, providers: 2310, status: 'active' },
]

export const geoStates: GeoState[] = [
  { id: 'np-bagmati', countryId: 'np', name: 'Bagmati', districts: 3, providers: 520 },
  { id: 'np-gandaki', countryId: 'np', name: 'Gandaki', districts: 2, providers: 210 },
  { id: 'np-koshi', countryId: 'np', name: 'Koshi', districts: 1, providers: 180 },
  { id: 'np-lumbini', countryId: 'np', name: 'Lumbini', districts: 1, providers: 330 },
  { id: 'in-delhi', countryId: 'in', name: 'Delhi', districts: 1, providers: 640 },
  { id: 'in-maharashtra', countryId: 'in', name: 'Maharashtra', districts: 2, providers: 760 },
  { id: 'in-karnataka', countryId: 'in', name: 'Karnataka', districts: 1, providers: 430 },
  { id: 'in-up', countryId: 'in', name: 'Uttar Pradesh', districts: 1, providers: 480 },
]

export const geoDistricts: GeoDistrict[] = [
  { id: 'ktm', stateId: 'np-bagmati', name: 'Kathmandu', cities: 3, providers: 340 },
  { id: 'ltp', stateId: 'np-bagmati', name: 'Lalitpur', cities: 2, providers: 110 },
  { id: 'bkt', stateId: 'np-bagmati', name: 'Bhaktapur', cities: 1, providers: 70 },
  { id: 'pkh', stateId: 'np-gandaki', name: 'Kaski', cities: 2, providers: 210 },
  { id: 'brt', stateId: 'np-koshi', name: 'Morang', cities: 1, providers: 180 },
  { id: 'btl', stateId: 'np-lumbini', name: 'Rupandehi', cities: 1, providers: 330 },
  { id: 'del', stateId: 'in-delhi', name: 'New Delhi', cities: 1, providers: 640 },
  { id: 'mum', stateId: 'in-maharashtra', name: 'Mumbai City', cities: 1, providers: 460 },
  { id: 'pune', stateId: 'in-maharashtra', name: 'Pune', cities: 1, providers: 300 },
  { id: 'blr', stateId: 'in-karnataka', name: 'Bengaluru Urban', cities: 1, providers: 430 },
  { id: 'lko', stateId: 'in-up', name: 'Lucknow', cities: 1, providers: 480 },
]

export const geoCities: GeoCity[] = [
  { id: 'ktm-city', districtId: 'ktm', name: 'Kathmandu', wards: 32, providers: 340, coverage: true },
  { id: 'lalitpur-city', districtId: 'ltp', name: 'Lalitpur', wards: 29, providers: 110, coverage: true },
  { id: 'bhaktapur-city', districtId: 'bkt', name: 'Bhaktapur', wards: 17, providers: 70, coverage: true },
  { id: 'pokhara', districtId: 'pkh', name: 'Pokhara', wards: 33, providers: 210, coverage: true },
  { id: 'birtamod', districtId: 'brt', name: 'Biratnagar', wards: 19, providers: 180, coverage: true },
  { id: 'butwal', districtId: 'btl', name: 'Butwal', wards: 19, providers: 330, coverage: true },
  { id: 'new-delhi', districtId: 'del', name: 'New Delhi', wards: 70, providers: 640, coverage: true },
  { id: 'mumbai', districtId: 'mum', name: 'Mumbai', wards: 24, providers: 460, coverage: true },
  { id: 'pune-city', districtId: 'pune', name: 'Pune', wards: 15, providers: 300, coverage: true },
  { id: 'bengaluru', districtId: 'blr', name: 'Bengaluru', wards: 28, providers: 430, coverage: true },
  { id: 'lucknow', districtId: 'lko', name: 'Lucknow', wards: 8, providers: 480, coverage: true },
]

export function statesOf(countryId: string): GeoState[] {
  return geoStates.filter((state) => state.countryId === countryId)
}

export function districtsOf(stateId: string): GeoDistrict[] {
  return geoDistricts.filter((district) => district.stateId === stateId)
}

export function citiesOf(districtId: string): GeoCity[] {
  return geoCities.filter((city) => city.districtId === districtId)
}
