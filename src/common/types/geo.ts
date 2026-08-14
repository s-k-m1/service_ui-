export interface Country {
  id: string
  name: string
  code: string
  currency: string
  states: number
  cities: number
  providers: number
  status: 'active' | 'disabled'
}

export interface GeoState {
  id: string
  countryId: string
  name: string
  districts: number
  providers: number
}

export interface GeoDistrict {
  id: string
  stateId: string
  name: string
  cities: number
  providers: number
}

export interface GeoCity {
  id: string
  districtId: string
  name: string
  wards: number
  providers: number
  coverage: boolean
}
