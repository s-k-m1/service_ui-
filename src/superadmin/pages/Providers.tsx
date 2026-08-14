import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Avatar } from '@/common/components/ui/Avatar'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { providers } from '@/superadmin/data/people'
import { scaleModel } from '@/superadmin/data/scale'
import { useScope } from '@/common/context/ScopeContext'
import { filterByCountry } from '@/common/utils/scope'
import { kycStatusTone } from '@/common/utils/status'
import { compactNumber, formatCurrency } from '@/common/utils/format'
import type { KycStatus, PlanTier, Provider, TableColumn } from '@/common/types'

const planTone: Record<PlanTier, 'neutral' | 'warning' | 'info' | 'success'> = {
  Free: 'neutral',
  Bronze: 'warning',
  Silver: 'neutral',
  Golden: 'warning',
  Platinum: 'info',
  Diamond: 'success',
}

const PAGE_SIZE = 10

export function Providers() {
  const { country } = useScope()
  const scopedProviders = filterByCountry(providers, country)
  const [deleted, setDeleted] = useLocalStorage<string[]>('sewa-direct:providers-deleted', [])
  const [patches, setPatches] = useLocalStorage<Record<string, Partial<Provider>>>('sewa-direct:providers-edits', {})
  const [invites, setInvites] = useLocalStorage<Provider[]>('sewa-direct:providers-extras', [])
  const invited = filterByCountry(invites, country)
  const rows = scopedProviders
    .filter((provider) => !deleted.includes(provider.id))
    .map((provider) => ({ ...provider, ...patches[provider.id] }))
    .concat(invited)
  const [inviting, setInviting] = useState(false)
  const [assignPlan, setAssignPlan] = useState(false)
  const [query, setQuery] = useState('')
  const [plan, setPlan] = useState('all')
  const [kyc, setKyc] = useState('all')
  const [region, setRegion] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState<Provider | null>(null)
  const sort = useSort<Provider>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'city', label: 'City', compare: (a, b) => a.city.localeCompare(b.city) },
      { value: 'jobs', label: 'Jobs', compare: (a, b) => a.jobs - b.jobs },
      { value: 'wallet', label: 'Wallet', compare: (a, b) => a.wallet - b.wallet },
    ],
    'name',
  )

  const total = scaleModel.providers.total

  const filtered = useMemo(() => {
    const result = rows.filter((provider) => {
      const matchesQuery =
        query === '' ||
        provider.name.toLowerCase().includes(query.toLowerCase()) ||
        provider.skills.join(' ').toLowerCase().includes(query.toLowerCase())
      const matchesPlan = plan === 'all' || provider.plan === plan
      const matchesKyc = kyc === 'all' || provider.kyc === kyc
      const matchesRegion =
        region === 'all' || (region === 'Nepal' ? provider.country === 'Nepal' : provider.country === 'India')
      return matchesQuery && matchesPlan && matchesKyc && matchesRegion
    })
    return sortRows(result, sort.options, sort.key, sort.direction)
  }, [query, plan, kyc, region, rows, sort.key, sort.direction])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const toggleRow = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))

  const columns: TableColumn<Provider>[] = [
    {
      key: 'select',
      header: '',
      render: (row) => (
        <input
          type="checkbox"
          checked={selected.includes(row.id)}
          onChange={() => toggleRow(row.id)}
          aria-label={`Select ${row.name}`}
          className="h-3.5 w-3.5 accent-primary-600"
        />
      ),
    },
    {
      key: 'name',
      header: 'Provider',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.skills.join(', ')}</p>
          </div>
        </div>
      ),
    },
    { key: 'city', header: 'Location', render: (row) => `${row.city}, ${row.country}` },
    {
      key: 'kyc',
      header: 'KYC',
      render: (row) => <Badge tone={kycStatusTone[row.kyc]}>{row.kyc.replace('_', ' ')}</Badge>,
    },
    { key: 'plan', header: 'Plan', render: (row) => <Badge tone={planTone[row.plan]}>{row.plan}</Badge> },
    { key: 'jobs', header: 'Jobs', align: 'right' },
    { key: 'wallet', header: 'Wallet', align: 'right', render: (row) => formatCurrency(row.wallet) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'danger'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions
          onEdit={() => setEditing(row)}
          onDelete={() => {
            if (invites.some((provider) => provider.id === row.id)) {
              setInvites((prev) => prev.filter((provider) => provider.id !== row.id))
            } else {
              setDeleted((prev) => [...prev, row.id])
            }
            setSelected((prev) => prev.filter((item) => item !== row.id))
          }}
          confirmText={`Delete ${row.name}`}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Provider Registry"
        description={`${compactNumber(total)} registered providers (${compactNumber(scaleModel.providers.byPlan.Free)} on Free tier). Search first — registries never load full tables.`}
        actions={
          <>
            {country ? <Badge tone="info">Isolated: {country}</Badge> : <Badge tone="neutral">Global scope</Badge>}
            <Button onClick={() => setInviting(true)}>Invite providers</Button>
          </>
        }
      />

      <section className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <RegistryStat label="Total providers" value={compactNumber(total)} note="Sharded by country" />
        <RegistryStat label="Free tier" value={compactNumber(scaleModel.providers.byPlan.Free)} note="20,000+ onboarding" />
        <RegistryStat label="Paid subscriptions" value={compactNumber(scaleModel.providers.total - scaleModel.providers.byPlan.Free)} note="2,000 per package" />
        <RegistryStat label="KYC verified" value={compactNumber(scaleModel.providers.byKyc.verified)} note={`${compactNumber(scaleModel.providers.byKyc.pending)} pending`} />
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search provider, skill or city..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          className="max-w-xs"
        />
        <Select
          value={plan}
          onChange={(event) => {
            setPlan(event.target.value)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All plans' },
            { value: 'Free', label: 'Free' },
            { value: 'Bronze', label: 'Bronze' },
            { value: 'Silver', label: 'Silver' },
            { value: 'Golden', label: 'Golden' },
            { value: 'Platinum', label: 'Platinum' },
            { value: 'Diamond', label: 'Diamond' },
          ]}
        />
        <Select
          value={kyc}
          onChange={(event) => {
            setKyc(event.target.value)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All KYC states' },
            { value: 'pending', label: 'Pending' },
            { value: 'under_review', label: 'Under Review' },
            { value: 'verified', label: 'Verified' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'suspended', label: 'Suspended' },
          ]}
        />
        <Select
          value={region}
          onChange={(event) => {
            setRegion(event.target.value)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All regions' },
            { value: 'Nepal', label: '🇳🇵 Nepal' },
            { value: 'India', label: '🇮🇳 India' },
          ]}
        />
        <span className="ml-auto text-xs text-muted">
          {query || plan !== 'all' || kyc !== 'all' || region !== 'all'
            ? `${filtered.length} matches in segment`
            : `Browsing segment of ${compactNumber(total)}`}
        </span>
        <SortControl
          options={sort.options}
          value={sort.key}
          onChange={sort.setKey}
          direction={sort.direction}
          onDirectionChange={sort.setDirection}
        />
      </div>

      {selected.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-primary-300 bg-primary-50 px-4 py-2.5">
          <span className="text-sm font-medium text-primary-800">{selected.length} selected</span>
          <Button
            size="sm"
            className="text-red-700"
            variant="ghost"
            onClick={() => {
              setPatches((prev) => {
                const next = { ...prev }
                for (const id of selected) next[id] = { ...next[id], status: 'suspended' }
                return next
              })
              setSelected([])
            }}
          >
            Suspend selected
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setAssignPlan(true)}>Assign plan</Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              const header = 'id,name,email,country,plan,kyc,status,wallet'
              const lines = selected.length > 0
                ? selected.map((id) => {
                    const row = rows.find((provider) => provider.id === id)
                    return row
                      ? [row.id, row.name, row.email, row.country, row.plan, row.kyc, row.status, row.wallet].join(',')
                      : ''
                  }).filter(Boolean)
                : rows.map((row) => [row.id, row.name, row.email, row.country, row.plan, row.kyc, row.status, row.wallet].join(','))
              const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv' })
              const link = document.createElement('a')
              link.href = URL.createObjectURL(blob)
              link.download = selected.length > 0 ? 'providers-selected.csv' : 'providers.csv'
              link.click()
              URL.revokeObjectURL(link.href)
            }}
          >
            Export CSV
          </Button>
          <button className="ml-auto text-xs font-medium text-primary-700 hover:underline" onClick={() => setSelected([])}>
            Clear selection
          </button>
        </div>
      ) : null}

      <Card>
        {visible.length > 0 ? (
          <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
        ) : (
          <CardBody>
            <p className="py-10 text-center text-sm text-muted">No providers match this segment. Widen the filters.</p>
          </CardBody>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
          <p className="text-xs text-muted">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {rows.length} providers (segment)
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
              ← Previous
            </Button>
            <span className="text-xs text-muted">Page {safePage} of {pageCount}</span>
            <Button size="sm" variant="secondary" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}>
              Next →
            </Button>
          </div>
        </div>
      </Card>

      <EditProviderModal
        provider={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) {
            setPatches((prev) => ({ ...prev, [editing.id]: { ...prev[editing.id], ...patch } }))
            setEditing(null)
          }
        }}
      />

      <InviteProviderModal
        open={inviting}
        onClose={() => setInviting(false)}
        onInvite={(provider) => {
          setInvites((prev) => [provider, ...prev])
          setInviting(false)
        }}
      />

      <AssignPlanModal
        open={assignPlan}
        count={selected.length}
        onClose={() => setAssignPlan(false)}
        onAssign={(plan) => {
          setPatches((prev) => {
            const next = { ...prev }
            for (const id of selected) next[id] = { ...next[id], plan }
            return next
          })
          setSelected([])
          setAssignPlan(false)
        }}
      />
    </div>
  )
}

function InviteProviderModal({
  open,
  onClose,
  onInvite,
}: {
  open: boolean
  onClose: () => void
  onInvite: (provider: Provider) => void
}) {
  const { country } = useScope()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [category, setCategory] = useState('')
  const [plan, setPlan] = useState<PlanTier>('Free')

  const valid = name.trim() !== '' && email.includes('@')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite provider"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!valid}
            onClick={() =>
              onInvite({
                id: `PV-${Date.now()}`,
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim() || '—',
                address: `${city.trim() || '—'}, ${state.trim() || '—'}`,
                city: city.trim() || '—',
                state: state.trim() || '—',
                country: country ?? 'Nepal',
                category: category.trim() || 'General',
                skills: [],
                gender: '—',
                dob: '—',
                occupation: category.trim() || 'Service provider',
                experience: 'New',
                rating: 0,
                reviews: 0,
                jobs: 0,
                kyc: 'pending',
                plan,
                commissionRate: plan === 'Free' ? 20 : 12,
                wallet: 0,
                status: 'active',
                joined: new Date().toISOString().slice(0, 10),
                verifiedSince: '—',
                citizenship: {
                  type: 'Citizenship',
                  number: '—',
                  issuedIn: '—',
                  validUntil: '—',
                },
              })
            }
          >
            Send invite
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Invites a provider in {country ?? 'global'} scope on the {plan} plan (commission {plan === 'Free' ? '20' : '12'}%). Invited providers appear at the top of the registry.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Full name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Sarita Gurung" />
          <Input label="Email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="e.g. sarita@mail.com" />
          <Input label="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="e.g. 98XXXXXXXX" />
          <Input label="City" value={city} onChange={(event) => setCity(event.target.value)} placeholder="e.g. Pokhara" />
          <Input label="State" value={state} onChange={(event) => setState(event.target.value)} placeholder="e.g. Gandaki" />
          <Input label="Category" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="e.g. Cleaning" />
          <Select
            label="Plan"
            value={plan}
            onChange={(event) => setPlan(event.target.value as PlanTier)}
            options={(['Free', 'Bronze', 'Silver', 'Golden', 'Platinum', 'Diamond'] as PlanTier[]).map((p) => ({ value: p, label: p }))}
          />
        </div>
      </div>
    </Modal>
  )
}

function AssignPlanModal({
  open,
  count,
  onClose,
  onAssign,
}: {
  open: boolean
  count: number
  onClose: () => void
  onAssign: (plan: PlanTier) => void
}) {
  const [plan, setPlan] = useState<PlanTier>('Free')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Assign plan to ${count} selected`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onAssign(plan)}>Assign {plan}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Batch-upgrades all {count} selected providers to the {plan} plan. Commission adjusts automatically.
        </p>
        <Select
          label="Plan"
          value={plan}
          onChange={(event) => setPlan(event.target.value as PlanTier)}
          options={(['Free', 'Bronze', 'Silver', 'Golden', 'Platinum', 'Diamond'] as PlanTier[]).map((p) => ({ value: p, label: p }))}
        />
      </div>
    </Modal>
  )
}

function EditProviderModal({
  provider,
  onClose,
  onSave,
}: {
  provider: Provider | null
  onClose: () => void
  onSave: (patch: Partial<Provider>) => void
}) {
  const [plan, setPlan] = useState<PlanTier>(provider?.plan ?? 'Free')
  const [kyc, setKyc] = useState<KycStatus>(provider?.kyc ?? 'pending')
  const [status, setStatus] = useState<'active' | 'suspended'>(provider?.status ?? 'active')

  useEffect(() => {
    if (provider) {
      setPlan(provider.plan)
      setKyc(provider.kyc)
      setStatus(provider.status)
    }
  }, [provider])

  return (
    <Modal
      open={provider !== null}
      onClose={onClose}
      title={`Edit provider — ${provider?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ plan, kyc, status })}>Save changes</Button>
        </>
      }
    >
      {provider ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {provider.skills.join(', ')} · {provider.city}, {provider.country} · {provider.jobs} jobs · wallet {formatCurrency(provider.wallet)}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Plan"
              value={plan}
              onChange={(event) => setPlan(event.target.value as PlanTier)}
              options={(['Free', 'Bronze', 'Silver', 'Golden', 'Platinum', 'Diamond'] as PlanTier[]).map((p) => ({ value: p, label: p }))}
            />
            <Select
              label="KYC status"
              value={kyc}
              onChange={(event) => setKyc(event.target.value as KycStatus)}
              options={(['pending', 'under_review', 'verified', 'rejected', 'suspended'] as KycStatus[]).map((k) => ({ value: k, label: k.replace('_', ' ') }))}
            />
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as 'active' | 'suspended')}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function RegistryStat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] text-muted">{note}</p>
    </div>
  )
}