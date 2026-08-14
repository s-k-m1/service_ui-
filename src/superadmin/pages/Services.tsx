import { useEffect, useMemo, useState } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link } from 'react-router-dom'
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
import { Pagination } from '@/common/components/ui/Pagination'
import { EmptyState } from '@/common/components/ui/EmptyState'
import { serviceCategories, saveService, servicesOf, servicesOfCountry, slugify } from '@/superadmin/data/services'
import { humanize } from '@/common/utils/status'
import { useScope } from '@/common/context/ScopeContext'
import { formatCurrency } from '@/common/utils/format'
import { cn } from '@/common/utils/cn'
import type { PricingType, ServiceItem, TableColumn } from '@/common/types'

const pricingTone: Record<PricingType, 'neutral' | 'info' | 'warning' | 'success' | 'danger'> = {
  fixed: 'success',
  hourly: 'info',
  daily: 'info',
  per_unit: 'warning',
  quote: 'warning',
  emergency: 'danger',
}

const PAGE_SIZE = 8

export function Services() {
  const { countryCode, currency } = useScope()
  const [categoryId, setCategoryId] = useState('all')
  const [view, setView] = useState<'cards' | 'list'>('list')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [patches, setPatches] = useState<Record<string, Partial<ServiceItem>>>({})
  const [hidden, setHidden] = useState<string[]>([])
  const [editing, setEditing] = useState<ServiceItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [version, setVersion] = useState(0)
  const sort = useSort<ServiceItem>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'providers', label: 'Providers', compare: (a, b) => a.providers - b.providers },
      { value: 'jobs', label: 'Jobs', compare: (a, b) => a.jobs - b.jobs },
      { value: 'revenue', label: 'Revenue', compare: (a, b) => a.revenue - b.revenue },
      { value: 'rating', label: 'Rating', compare: (a, b) => a.rating - b.rating },
      { value: 'basePrice', label: 'Base Price', compare: (a, b) => a.basePrice - b.basePrice },
    ],
    'jobs',
    'desc',
  )

  const all = (countryCode ? servicesOfCountry(countryCode) : serviceCategories.flatMap((cat) => servicesOf(cat.id)))
    .filter((service) => !hidden.includes(service.id))
    .map((service) => ({ ...service, ...patches[service.id] }))
  void version

  const filtered = useMemo(() => {
    const base = categoryId === 'all' ? all : all.filter((s) => s.categoryId === categoryId)
    const scoped = query === '' ? base : base.filter(
      (service) =>
        service.name.toLowerCase().includes(query.toLowerCase()) ||
        service.description.toLowerCase().includes(query.toLowerCase()),
    )
    return sortRows(scoped, sort.options, sort.key, sort.direction)
  }, [categoryId, query, all, sort.key, sort.direction])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const priceOf = (row: ServiceItem) => {
    if (countryCode && row.perCountry[countryCode]) {
      const local = row.perCountry[countryCode]
      return `${currency.symbol}${local.basePrice.toLocaleString()} ${local.currency}`
    }
    return formatCurrency(row.basePrice)
  }

  const columns: TableColumn<ServiceItem>[] = [
    {
      key: 'name',
      header: 'Service',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="max-w-[280px] truncate text-xs text-muted">{row.description}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => {
        const cat = serviceCategories.find((c) => c.id === row.categoryId)
        return <Badge tone="neutral">{cat?.icon} {cat?.name ?? row.categoryId}</Badge>
      },
    },
    {
      key: 'pricingTypes',
      header: 'Pricing',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {row.pricingTypes.map((type) => (
            <Badge key={type} tone={pricingTone[type]}>{humanize(type)}</Badge>
          ))}
        </div>
      ),
    },
    { key: 'basePrice', header: 'Base Price', align: 'right', render: (row) => priceOf(row) },
    { key: 'providers', header: 'Providers', align: 'right' },
    { key: 'jobs', header: 'Jobs', align: 'right' },
    {
      key: 'revenue',
      header: 'Revenue',
      align: 'right',
      render: (row) => formatCurrency(row.revenue),
    },
    {
      key: 'rating',
      header: 'Rating',
      align: 'right',
      render: (row) => <span className="font-medium text-ink">★ {row.rating.toFixed(1)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const localStatus = countryCode ? row.perCountry[countryCode]?.status : row.status
        return <Badge tone={localStatus === 'active' ? 'success' : 'danger'}>{localStatus}</Badge>
      },
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <RowActions
            onEdit={() => setEditing(row)}
            onDelete={() => setHidden((prev) => [...prev, row.id])}
            confirmText="Delete service"
          />
          <Link
            to={href(`/services/${row.slug}`)}
            className="inline-flex h-8 items-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-50"
          >
            Open dashboard →
          </Link>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Service Management"
        description="Hierarchical categories, pricing types (Fixed, Hourly, Daily, Per Unit, Quote, Emergency) and location-based pricing. Click any service to open its dedicated dashboard."
        actions={<Button onClick={() => setAdding(true)}>Add service</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search services..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          className="max-w-xs"
        />
        <div className="flex flex-wrap gap-1.5">
          <CategoryChip label="All" active={categoryId === 'all'} onClick={() => { setCategoryId('all'); setPage(1) }} />
          {serviceCategories.map((cat) => (
            <CategoryChip
              key={cat.id}
              label={`${cat.icon} ${cat.name}`}
              active={categoryId === cat.id}
              onClick={() => { setCategoryId(cat.id); setPage(1) }}
            />
          ))}
        </div>
        <div className="ml-auto flex gap-1 rounded-lg border border-line bg-white p-1">
          <button
            onClick={() => setView('cards')}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              view === 'cards' ? 'bg-primary-600 text-white' : 'text-muted hover:text-ink',
            )}
          >
            ▦ Cards
          </button>
          <button
            onClick={() => setView('list')}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              view === 'list' ? 'bg-primary-600 text-white' : 'text-muted hover:text-ink',
            )}
          >
            ☰ List
          </button>
        </div>
        <SortControl
          options={sort.options}
          value={sort.key}
          onChange={sort.setKey}
          direction={sort.direction}
          onDirectionChange={sort.setDirection}
        />
        <span className="text-xs text-muted">{filtered.length} services in view</span>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardBody>
            <EmptyState title="No services" description="No services match these filters in the current scope." />
          </CardBody>
        </Card>
      ) : view === 'cards' ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((service) => {
            const cat = serviceCategories.find((c) => c.id === service.categoryId)
            const localStatus = countryCode ? service.perCountry[countryCode]?.status : service.status
            return (
              <Link
                key={service.id}
                to={href(`/services/${service.slug}`)}
                className="group overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: service.color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-ink">{service.name}</h3>
                      <p className="text-xs text-muted">{cat?.icon} {cat?.name}</p>
                    </div>
                    <Badge tone={localStatus === 'active' ? 'success' : 'danger'}>{localStatus}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-muted">{service.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {service.pricingTypes.map((type) => (
                      <Badge key={type} tone={pricingTone[type]}>{humanize(type)}</Badge>
                    ))}
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-2">
                    <ServiceStat label="Providers" value={String(service.providers)} />
                    <ServiceStat label="Jobs" value={service.jobs.toLocaleString()} />
                    <ServiceStat label="Rating" value={`★ ${service.rating.toFixed(1)}`} />
                  </dl>
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3 py-2.5">
                    <span className="text-xs text-muted">Base price</span>
                    <span className="text-sm font-semibold text-ink">{priceOf(service)}</span>
                  </div>
                  <p className="mt-4 flex items-center justify-between text-sm font-medium text-primary-600">
                    Open {service.name} dashboard
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </div>
              </Link>
            )
          })}
        </section>
      ) : (
        <Card>
          <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
          <Pagination page={safePage} pageCount={pageCount} total={filtered.length} label="services" pageSize={PAGE_SIZE} onPage={setPage} />
        </Card>
      )}

      {view === 'cards' ? (
        <div className="mt-4">
          <Pagination page={safePage} pageCount={pageCount} total={filtered.length} label="services" pageSize={PAGE_SIZE} onPage={setPage} className="border border-line rounded-xl bg-white mt-0" />
        </div>
      ) : null}

      <EditServiceModal
        service={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) setPatches((prev) => ({ ...prev, [editing.id]: { ...prev[editing.id], ...patch } }))
          setEditing(null)
        }}
      />

      <AddServiceModal
        open={adding}
        onClose={() => setAdding(false)}
        onCreate={(item) => {
          saveService(item)
          setVersion((prev) => prev + 1)
          setAdding(false)
        }}
      />

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-xs leading-relaxed text-muted">
        Each service runs its own dashboard — providers, customers, bookings, finance ledger and revenue graphs are
        scoped to {countryCode ? 'the active country' : 'each country'} and open when you click a service card.
      </div>
    </div>
  )
}

function CategoryChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
        active ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-line bg-white text-muted hover:text-ink',
      )}
    >
      {label}
    </button>
  )
}

function AddServiceModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (item: ServiceItem) => void
}) {
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(serviceCategories[0].id)
  const [npPrice, setNpPrice] = useState('')
  const [inPrice, setInPrice] = useState('')
  const [description, setDescription] = useState('')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add service"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!name.trim()}
            onClick={() =>
              onCreate({
                id: `svc-${Date.now()}`,
                slug: slugify(name),
                categoryId,
                name: name.trim(),
                description: description.trim() || 'Newly added service — details coming soon.',
                color: '#6b7075',
                pricingTypes: ['fixed'],
                basePrice: Number(npPrice) || 0,
                perCountry: {
                  np: { basePrice: Number(npPrice) || 0, currency: 'NPR', status: 'active' },
                  in: { basePrice: Number(inPrice) || 0, currency: 'INR', status: 'active' },
                },
                providers: 0,
                jobs: 0,
                revenue: 0,
                rating: 0,
                cityPricing: false,
                status: 'active',
              })
            }
          >
            Create service
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Publishes a new service across both markets with per-country pricing. It appears in the list and on country dashboards immediately.
        </p>
        <Input label="Service name" placeholder="e.g. CCTV Installation" value={name} onChange={(event) => setName(event.target.value)} />
        <Select
          label="Category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          options={serviceCategories.map((cat) => ({ value: cat.id, label: `${cat.icon} ${cat.name}` }))}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Base price · Nepal (रू NPR)" type="number" placeholder="0" value={npPrice} onChange={(event) => setNpPrice(event.target.value)} />
          <Input label="Base price · India (₹ INR)" type="number" placeholder="0" value={inPrice} onChange={(event) => setInPrice(event.target.value)} />
        </div>
        <Input label="Description" placeholder="Short description shown on the dashboard" value={description} onChange={(event) => setDescription(event.target.value)} />
      </div>
    </Modal>
  )
}

function EditServiceModal({
  service,
  onClose,
  onSave,
}: {
  service: ServiceItem | null
  onClose: () => void
  onSave: (patch: Partial<ServiceItem>) => void
}) {
  const [status, setStatus] = useState<'active' | 'disabled'>(service?.status ?? 'active')
  const [basePrice, setBasePrice] = useState(String(service?.basePrice ?? 0))

  useEffect(() => {
    if (service) {
      setStatus(service.status)
      setBasePrice(String(service.basePrice))
    }
  }, [service])

  return (
    <Modal
      open={service !== null}
      onClose={onClose}
      title={`Edit service — ${service?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status, basePrice: Number(basePrice) || 0 })}>Save changes</Button>
        </>
      }
    >
      {service ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {service.name} · {service.jobs.toLocaleString()} jobs · ★ {service.rating.toFixed(1)} · {service.providers} providers
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as 'active' | 'disabled')}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'disabled', label: 'Disabled' },
              ]}
            />
            <Input label="Base Price" type="number" value={basePrice} onChange={(event) => setBasePrice(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function ServiceStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-2 py-2 text-center">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}