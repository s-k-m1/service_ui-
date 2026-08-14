import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { citiesOf, countries as countryData, districtsOf, statesOf } from '@/superadmin/data/geo'
import { useScope } from '@/common/context/ScopeContext'
import { cn } from '@/common/utils/cn'
import type { Country, GeoCity, GeoDistrict, GeoState } from '@/common/types/geo'
import type { TableColumn } from '@/common/types'

type Level = 'countries' | 'states' | 'districts' | 'cities'

export function Locations() {
  const { countryCode } = useScope()
  const locked = countryCode !== null
  const [level, setLevel] = useState<Level>('countries')
  const [countryId, setCountryId] = useState('np')
  const [stateId, setStateId] = useState<string | null>(null)
  const [districtId, setDistrictId] = useState<string | null>(null)

  const effectiveCountryId = locked ? (countryCode as string) : countryId

  const [countryRows, setCountryRows] = useState<Country[]>(() =>
    locked ? countryData.filter((country) => country.id === countryCode) : countryData,
  )
  const [stateRows, setStateRows] = useState<GeoState[]>(() => statesOf(effectiveCountryId))
  const [districtRows, setDistrictRows] = useState<GeoDistrict[]>([])
  const [cityRows, setCityRows] = useState<GeoCity[]>([])

  useEffect(() => setStateRows(statesOf(effectiveCountryId)), [effectiveCountryId])
  useEffect(() => {
    setDistrictRows(stateId ? districtsOf(stateId) : [])
    setCityRows([])
    setDistrictId(null)
  }, [stateId])
  useEffect(() => setCityRows(districtId ? citiesOf(districtId) : []), [districtId])

  const selectedCountry = countryRows.find((country) => country.id === effectiveCountryId)
  const selectedState = stateRows.find((state) => state.id === stateId)
  const selectedDistrict = districtRows.find((district) => district.id === districtId)

  const totalStates = stateRows.length
  const totalDistricts = districtRows.length || (selectedCountry?.cities ?? 0)
  const totalCities = cityRows.length
  const coveredCities = cityRows.filter((city) => city.coverage).length
  const totalProviders = countryRows.reduce((sum, country) => sum + country.providers, 0)

  const drill = (nextLevel: Level) => {
    setLevel(nextLevel)
    if (nextLevel === 'states' && !stateRows.length && !stateId) setStateId(null)
  }

  return (
    <div>
      <PageHeader
        title="Geographic Management"
        description="Country → State/Province → District → City/Municipality hierarchy with per-level provider coverage."
        actions={
          <>
            {locked ? <Badge tone="info">Scoped: {selectedCountry?.name ?? 'Workspace'}</Badge> : <Badge tone="neutral">Super Admin scope</Badge>}
            <Button onClick={() => drill('countries')}>+ Add location</Button>
          </>
        }
      />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <HierarchyStat label="Countries" value={String(countryRows.length)} note={`${totalProviders.toLocaleString()} providers managed`} />
        <HierarchyStat label="States" value={String(totalStates)} note={selectedCountry ? `${selectedCountry.name} scope` : 'Across both countries'} />
        <HierarchyStat label="Districts" value={String(totalDistricts)} note={selectedState ? `${selectedState.name} scope` : 'Select a state to drill'} />
        <HierarchyStat
          label="Cities"
          value={String(totalCities)}
          note={cityRows.length > 0 ? `${coveredCities}/${totalCities} covered` : 'Select a district to drill'}
        />
      </section>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {([
          { key: 'countries', label: '🌐 Countries', hint: null as string | null },
          { key: 'states', label: `States${selectedCountry ? ` — ${selectedCountry.name}` : ''}`, hint: selectedCountry?.name ?? null },
          { key: 'districts', label: `Districts${selectedState ? ` — ${selectedState.name}` : ''}`, hint: selectedState?.name ?? null },
          { key: 'cities', label: `Cities${selectedDistrict ? ` — ${selectedDistrict.name}` : ''}`, hint: selectedDistrict?.name ?? null },
        ] as { key: Level; label: string; hint: string | null }[]).map((step, index) => (
          <div key={step.key} className="flex items-center gap-2">
            {index > 0 ? <span className="text-xs text-muted">→</span> : null}
            <button
              onClick={() => setLevel(step.key)}
              disabled={!step.hint && step.key !== 'countries' && !(step.key === 'states' && selectedCountry)}
              className={cn(
                'rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                level === step.key ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-line bg-white text-muted hover:text-ink',
                !step.hint && step.key !== 'countries' ? 'cursor-not-allowed opacity-40' : '',
              )}
            >
              {step.label}
            </button>
          </div>
        ))}
      </div>

      {level === 'countries' ? (
        <CountryTable
          rows={countryRows}
          onRowsChange={setCountryRows}
          locked={locked}
          onOpenCountry={(id) => {
            setCountryId(id)
            setStateId(null)
            setDistrictId(null)
            setLevel('states')
          }}
        />
      ) : null}

      {level === 'states' ? (
        <StateTable
          rows={stateRows}
          onRowsChange={setStateRows}
          onAdd={(row) => setStateRows((prev) => [...prev, row])}
          onOpenState={(id) => {
            setStateId(id)
            setLevel('districts')
          }}
        />
      ) : null}

      {level === 'districts' ? (
        <DistrictTable
          rows={districtRows}
          onRowsChange={setDistrictRows}
          onAdd={(row) => setDistrictRows((prev) => [...prev, row])}
          onOpenDistrict={(id) => {
            setDistrictId(id)
            setLevel('cities')
          }}
        />
      ) : null}

      {level === 'cities' ? (
        <CityTable
          rows={cityRows}
          onRowsChange={setCityRows}
          onAdd={(row) => setCityRows((prev) => [...prev, row])}
        />
      ) : null}
    </div>
  )
}

function ListToolbar({
  search,
  onSearch,
  filters,
  count,
  sortControl,
}: {
  search: string
  onSearch: (value: string) => void
  filters: React.ReactNode
  count: string
  sortControl: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-5 py-3">
      <Input
        placeholder="Search by name…"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        className="max-w-xs"
      />
      {filters}
      {sortControl}
      <span className="ml-auto text-xs text-muted">{count}</span>
    </div>
  )
}

function CountryTable({ rows, onRowsChange, locked, onOpenCountry }: {
  rows: Country[]
  onRowsChange: (rows: Country[]) => void
  locked: boolean
  onOpenCountry: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [editing, setEditing] = useState<Country | null>(null)
  const [adding, setAdding] = useState(false)
  const sort = useSort<Country>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'code', label: 'Code', compare: (a, b) => a.code.localeCompare(b.code) },
      { value: 'states', label: 'States', compare: (a, b) => a.states - b.states },
      { value: 'providers', label: 'Providers', compare: (a, b) => a.providers - b.providers },
    ],
    'name',
  )

  const visible = useMemo(() => {
    return sortRows(
      rows
        .filter((row) => statusFilter === 'all' || row.status === statusFilter)
        .filter((row) => query === '' || `${row.name} ${row.code} ${row.currency}`.toLowerCase().includes(query.toLowerCase())),
      sort.options,
      sort.key,
      sort.direction,
    )
  }, [rows, statusFilter, query, sort.key, sort.direction])

  const save = (target: Country | null, patch: Partial<Country>) => {
    if (target) onRowsChange(rows.map((row) => (row.id === target.id ? { ...row, ...patch } : row)))
    else {
      onRowsChange([...rows, {
        id: `new-${Date.now()}`,
        name: patch.name ?? 'New Country',
        code: patch.code?.toUpperCase() ?? 'XX',
        currency: patch.currency ?? 'NPR',
        states: 0,
        cities: 0,
        providers: patch.providers ?? 0,
        status: patch.status ?? 'active',
      }])
    }
  }

  const columns: TableColumn<Country>[] = [
    { key: 'name', header: 'Country', render: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: 'code', header: 'Code', render: (row) => <Badge tone="neutral">{row.code}</Badge> },
    { key: 'currency', header: 'Currency' },
    { key: 'states', header: 'States', align: 'right' },
    { key: 'cities', header: 'Cities', align: 'right' },
    { key: 'providers', header: 'Providers', align: 'right', render: (row) => <span className="font-medium text-ink">{row.providers.toLocaleString()}</span> },
    { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>{row.status}</Badge> },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => onOpenCountry(row.id)} disabled={locked && row.id !== rows[0]?.id}>Manage →</Button>
          {!locked ? (
            <RowActions
              onEdit={() => setEditing(row)}
              onDelete={() => onRowsChange(rows.filter((item) => item.id !== row.id))}
              confirmText={`Delete ${row.name}`}
            />
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <Card className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <div>
          <p className="text-sm font-semibold text-ink">Countries</p>
          <p className="text-xs text-muted">{locked ? 'Workspace-scoped — only your country is manageable' : 'Super Admin manages the country roster'}</p>
        </div>
        {!locked ? <Button size="sm" onClick={() => setAdding(true)}>+ Add country</Button> : null}
      </div>
      <ListToolbar
        search={query}
        onSearch={setQuery}
        count={`${visible.length} of ${rows.length} countries`}
        filters={
          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'active', label: 'Active' },
              { value: 'disabled', label: 'Disabled' },
            ]}
            className="w-auto"
          />
        }
        sortControl={
          <SortControl options={sort.options} value={sort.key} onChange={sort.setKey} direction={sort.direction} onDirectionChange={sort.setDirection} />
        }
      />
      {visible.length > 0 ? (
        <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      ) : (
        <CardBody><p className="py-10 text-center text-sm text-muted">No countries match. Widen the filters.</p></CardBody>
      )}

      <CountryModal
        open={adding || editing !== null}
        country={editing}
        onClose={() => { setAdding(false); setEditing(null) }}
        onSave={(patch) => { save(editing, patch); setAdding(false); setEditing(null) }}
      />
    </Card>
  )
}

function StateTable({ rows, onRowsChange, onAdd, onOpenState }: {
  rows: GeoState[]
  onRowsChange: (rows: GeoState[]) => void
  onAdd: (row: GeoState) => void
  onOpenState: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [activity, setActivity] = useState('all')
  const [editing, setEditing] = useState<GeoState | null>(null)
  const [adding, setAdding] = useState(false)
  const sort = useSort<GeoState>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'districts', label: 'Districts', compare: (a, b) => a.districts - b.districts },
      { value: 'providers', label: 'Providers', compare: (a, b) => a.providers - b.providers },
    ],
    'name',
  )

  const visible = useMemo(() => {
    return sortRows(
      rows
        .filter((row) => activity === 'all' || (activity === 'high' ? row.providers >= 500 : row.providers < 500))
        .filter((row) => query === '' || row.name.toLowerCase().includes(query.toLowerCase())),
      sort.options,
      sort.key,
      sort.direction,
    )
  }, [rows, activity, query, sort.key, sort.direction])

  const columns: TableColumn<GeoState>[] = [
    { key: 'name', header: 'State / Province', render: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: 'districts', header: 'Districts', align: 'right' },
    { key: 'providers', header: 'Providers', align: 'right', render: (row) => <span className="font-medium text-ink">{row.providers.toLocaleString()}</span> },
    {
      key: 'activity',
      header: 'Activity',
      render: (row) => <Badge tone={row.providers >= 500 ? 'success' : 'info'}>{row.providers >= 500 ? 'High' : 'Standard'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => onOpenState(row.id)}>Drill in →</Button>
          <RowActions
            onEdit={() => setEditing(row)}
            onDelete={() => onRowsChange(rows.filter((item) => item.id !== row.id))}
            confirmText={`Delete ${row.name}`}
          />
        </div>
      ),
    },
  ]

  return (
    <Card className="mt-4">
      <ListHeader title="States / Provinces" subtitle="Admin teams scope to these shards" onAdd={() => setAdding(true)} actionLabel="+ Add state" hideAdd={rows.length === 0} />
      <ListToolbar
        search={query}
        onSearch={setQuery}
        count={`${visible.length} of ${rows.length} states`}
        filters={
          <Select
            value={activity}
            onChange={(event) => setActivity(event.target.value)}
            options={[
              { value: 'all', label: 'All activity' },
              { value: 'high', label: '500+ providers' },
              { value: 'low', label: 'Under 500' },
            ]}
            className="w-auto"
          />
        }
        sortControl={
          <SortControl options={sort.options} value={sort.key} onChange={sort.setKey} direction={sort.direction} onDirectionChange={sort.setDirection} />
        }
      />
      {visible.length > 0 ? (
        <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      ) : (
        <CardBody><p className="py-10 text-center text-sm text-muted">No states match. Widen the filters.</p></CardBody>
      )}

      <StateModal
        open={adding || editing !== null}
        state={editing}
        countryId={editing?.countryId ?? ''}
        onClose={() => { setAdding(false); setEditing(null) }}
        onSave={(patch) => {
          if (editing) onRowsChange(rows.map((row) => (row.id === editing.id ? { ...row, ...patch } : row)))
          else onAdd({ id: `new-${Date.now()}`, countryId: patch.countryId ?? '', name: patch.name ?? 'New State', districts: 0, providers: patch.providers ?? 0 })
          setAdding(false)
          setEditing(null)
        }}
      />
    </Card>
  )
}

function DistrictTable({ rows, onRowsChange, onAdd, onOpenDistrict }: {
  rows: GeoDistrict[]
  onRowsChange: (rows: GeoDistrict[]) => void
  onAdd: (row: GeoDistrict) => void
  onOpenDistrict: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [activity, setActivity] = useState('all')
  const [editing, setEditing] = useState<GeoDistrict | null>(null)
  const [adding, setAdding] = useState(false)
  const sort = useSort<GeoDistrict>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'cities', label: 'Cities', compare: (a, b) => a.cities - b.cities },
      { value: 'providers', label: 'Providers', compare: (a, b) => a.providers - b.providers },
    ],
    'name',
  )

  const visible = useMemo(() => {
    return sortRows(
      rows
        .filter((row) => activity === 'all' || (activity === 'high' ? row.providers >= 300 : row.providers < 300))
        .filter((row) => query === '' || row.name.toLowerCase().includes(query.toLowerCase())),
      sort.options,
      sort.key,
      sort.direction,
    )
  }, [rows, activity, query, sort.key, sort.direction])

  const columns: TableColumn<GeoDistrict>[] = [
    { key: 'name', header: 'District', render: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: 'cities', header: 'Cities', align: 'right' },
    { key: 'providers', header: 'Providers', align: 'right', render: (row) => <span className="font-medium text-ink">{row.providers.toLocaleString()}</span> },
    {
      key: 'coverage',
      header: 'Coverage',
      render: (row) => <Badge tone={row.providers >= 150 ? 'success' : 'warning'}>{row.providers >= 150 ? 'Good' : 'Thin'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => onOpenDistrict(row.id)}>View cities →</Button>
          <RowActions
            onEdit={() => setEditing(row)}
            onDelete={() => onRowsChange(rows.filter((item) => item.id !== row.id))}
            confirmText={`Delete ${row.name}`}
          />
        </div>
      ),
    },
  ]

  return (
    <Card className="mt-4">
      <ListHeader title="Districts" subtitle="Coverage planning unit under the selected state" onAdd={() => setAdding(true)} actionLabel="+ Add district" hideAdd={rows.length === 0} />
      <ListToolbar
        search={query}
        onSearch={setQuery}
        count={`${visible.length} of ${rows.length} districts`}
        filters={
          <Select
            value={activity}
            onChange={(event) => setActivity(event.target.value)}
            options={[
              { value: 'all', label: 'All coverage' },
              { value: 'high', label: 'Good (150+ providers)' },
              { value: 'low', label: 'Thin (under 150)' },
            ]}
            className="w-auto"
          />
        }
        sortControl={
          <SortControl options={sort.options} value={sort.key} onChange={sort.setKey} direction={sort.direction} onDirectionChange={sort.setDirection} />
        }
      />
      {visible.length > 0 ? (
        <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      ) : (
        <CardBody><p className="py-10 text-center text-sm text-muted">No districts match. Widen the filters.</p></CardBody>
      )}

      <DistrictModal
        open={adding || editing !== null}
        district={editing}
        stateId={editing?.stateId ?? ''}
        onClose={() => { setAdding(false); setEditing(null) }}
        onSave={(patch) => {
          if (editing) onRowsChange(rows.map((row) => (row.id === editing.id ? { ...row, ...patch } : row)))
          else onAdd({ id: `new-${Date.now()}`, stateId: patch.stateId ?? '', name: patch.name ?? 'New District', cities: 0, providers: patch.providers ?? 0 })
          setAdding(false)
          setEditing(null)
        }}
      />
    </Card>
  )
}

function CityTable({ rows, onRowsChange, onAdd }: {
  rows: GeoCity[]
  onRowsChange: (rows: GeoCity[]) => void
  onAdd: (row: GeoCity) => void
}) {
  const [query, setQuery] = useState('')
  const [coverageFilter, setCoverageFilter] = useState('all')
  const [editing, setEditing] = useState<GeoCity | null>(null)
  const [adding, setAdding] = useState(false)
  const sort = useSort<GeoCity>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'wards', label: 'Wards', compare: (a, b) => a.wards - b.wards },
      { value: 'providers', label: 'Providers', compare: (a, b) => a.providers - b.providers },
    ],
    'name',
  )

  const visible = useMemo(() => {
    return sortRows(
      rows
        .filter((row) => coverageFilter === 'all' || (coverageFilter === 'covered' ? row.coverage : !row.coverage))
        .filter((row) => query === '' || row.name.toLowerCase().includes(query.toLowerCase())),
      sort.options,
      sort.key,
      sort.direction,
    )
  }, [rows, coverageFilter, query, sort.key, sort.direction])

  const columns: TableColumn<GeoCity>[] = [
    { key: 'name', header: 'City / Municipality', render: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: 'wards', header: 'Wards', align: 'right' },
    { key: 'providers', header: 'Providers', align: 'right', render: (row) => <span className="font-medium text-ink">{row.providers.toLocaleString()}</span> },
    {
      key: 'coverage',
      header: 'Coverage',
      render: (row) => <Badge tone={row.coverage ? 'success' : 'neutral'}>{row.coverage ? 'Covered' : 'Uncovered'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions
          onEdit={() => setEditing(row)}
          onDelete={() => onRowsChange(rows.filter((item) => item.id !== row.id))}
          confirmText={`Delete ${row.name}`}
        />
      ),
    },
  ]

  return (
    <Card className="mt-4">
      <ListHeader title="Cities & Coverage" subtitle="Ward-level coverage flags steer matching reach" onAdd={() => setAdding(true)} actionLabel="+ Add city" hideAdd={rows.length === 0} />
      <ListToolbar
        search={query}
        onSearch={setQuery}
        count={`${visible.length} of ${rows.length} cities`}
        filters={
          <Select
            value={coverageFilter}
            onChange={(event) => setCoverageFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All coverage' },
              { value: 'covered', label: 'Covered' },
              { value: 'uncovered', label: 'Uncovered' },
            ]}
            className="w-auto"
          />
        }
        sortControl={
          <SortControl options={sort.options} value={sort.key} onChange={sort.setKey} direction={sort.direction} onDirectionChange={sort.setDirection} />
        }
      />
      {visible.length > 0 ? (
        <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      ) : (
        <CardBody><p className="py-10 text-center text-sm text-muted">No cities match. Widen the filters.</p></CardBody>
      )}

      <CityModal
        open={adding || editing !== null}
        city={editing}
        districtId={editing?.districtId ?? ''}
        onClose={() => { setAdding(false); setEditing(null) }}
        onSave={(patch) => {
          if (editing) onRowsChange(rows.map((row) => (row.id === editing.id ? { ...row, ...patch } : row)))
          else onAdd({ id: `new-${Date.now()}`, districtId: patch.districtId ?? '', name: patch.name ?? 'New City', wards: patch.wards ?? 0, providers: patch.providers ?? 0, coverage: patch.coverage ?? false })
          setAdding(false)
          setEditing(null)
        }}
      />
    </Card>
  )
}

function ListHeader({ title, subtitle, onAdd, actionLabel, hideAdd }: {
  title: string
  subtitle: string
  onAdd: () => void
  actionLabel: string
  hideAdd: boolean
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-muted">{subtitle}</p>
      </div>
      {!hideAdd ? <Button size="sm" onClick={onAdd}>{actionLabel}</Button> : null}
    </div>
  )
}

function HierarchyStat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] text-muted">{note}</p>
    </div>
  )
}

function CountryModal({ open, country, onClose, onSave }: {
  open: boolean
  country: Country | null
  onClose: () => void
  onSave: (patch: Partial<Country>) => void
}) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [currency, setCurrency] = useState('NPR')
  const [providers, setProviders] = useState('0')
  const [status, setStatus] = useState<'active' | 'disabled'>('active')

  useEffect(() => {
    if (country) {
      setName(country.name)
      setCode(country.code)
      setCurrency(country.currency)
      setProviders(String(country.providers))
      setStatus(country.status)
    }
  }, [country])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={country ? `Edit country — ${country.name}` : 'Add country'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ name, code, currency, providers: Number(providers) || 0, status })}>Save</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Country name" value={name} onChange={(event) => setName(event.target.value)} />
        <Input label="ISO code" value={code} maxLength={2} onChange={(event) => setCode(event.target.value)} />
        <Input label="Currency" value={currency} maxLength={3} onChange={(event) => setCurrency(event.target.value)} />
        <Input label="Providers" type="number" value={providers} onChange={(event) => setProviders(event.target.value)} />
        <Select
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value as 'active' | 'disabled')}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'disabled', label: 'Disabled' },
          ]}
        />
      </div>
    </Modal>
  )
}

function StateModal({ open, state, countryId, onClose, onSave }: {
  open: boolean
  state: GeoState | null
  countryId: string
  onClose: () => void
  onSave: (patch: Partial<GeoState>) => void
}) {
  const [name, setName] = useState('')
  const [providers, setProviders] = useState('0')

  useEffect(() => {
    setName(state?.name ?? '')
    setProviders(String(state?.providers ?? 0))
  }, [state])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={state ? `Edit state — ${state.name}` : 'Add state'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ name, providers: Number(providers) || 0, countryId })}>Save</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="State name" value={name} onChange={(event) => setName(event.target.value)} />
        <Input label="Providers" type="number" value={providers} onChange={(event) => setProviders(event.target.value)} />
      </div>
    </Modal>
  )
}

function DistrictModal({ open, district, stateId, onClose, onSave }: {
  open: boolean
  district: GeoDistrict | null
  stateId: string
  onClose: () => void
  onSave: (patch: Partial<GeoDistrict>) => void
}) {
  const [name, setName] = useState('')
  const [providers, setProviders] = useState('0')

  useEffect(() => {
    setName(district?.name ?? '')
    setProviders(String(district?.providers ?? 0))
  }, [district])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={district ? `Edit district — ${district.name}` : 'Add district'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ name, providers: Number(providers) || 0, stateId })}>Save</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="District name" value={name} onChange={(event) => setName(event.target.value)} />
        <Input label="Providers" type="number" value={providers} onChange={(event) => setProviders(event.target.value)} />
      </div>
    </Modal>
  )
}

function CityModal({ open, city, districtId, onClose, onSave }: {
  open: boolean
  city: GeoCity | null
  districtId: string
  onClose: () => void
  onSave: (patch: Partial<GeoCity>) => void
}) {
  const [name, setName] = useState('')
  const [wards, setWards] = useState('0')
  const [providers, setProviders] = useState('0')
  const [coverage, setCoverage] = useState(false)

  useEffect(() => {
    setName(city?.name ?? '')
    setWards(String(city?.wards ?? 0))
    setProviders(String(city?.providers ?? 0))
    setCoverage(city?.coverage ?? false)
  }, [city])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={city ? `Edit city — ${city.name}` : 'Add city'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ name, wards: Number(wards) || 0, providers: Number(providers) || 0, coverage, districtId })}>Save</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="City name" value={name} onChange={(event) => setName(event.target.value)} />
        <Input label="Wards" type="number" value={wards} onChange={(event) => setWards(event.target.value)} />
        <Input label="Providers" type="number" value={providers} onChange={(event) => setProviders(event.target.value)} />
        <Select
          label="Coverage"
          value={coverage ? 'covered' : 'uncovered'}
          onChange={(event) => setCoverage(event.target.value === 'covered')}
          options={[
            { value: 'covered', label: 'Covered' },
            { value: 'uncovered', label: 'Uncovered' },
          ]}
        />
      </div>
    </Modal>
  )
}