import { useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Modal } from '@/common/components/ui/Modal'
import { Select } from '@/common/components/ui/Select'
import { Toggle } from '@/common/components/ui/Toggle'
import { EmptyState } from '@/common/components/ui/EmptyState'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { useScope } from '@/common/context/ScopeContext'
import { plans } from '@/superadmin/data/finance'
import { packageBudgets } from '@/superadmin/data/packages'
import { formatCurrency } from '@/common/utils/format'
import type { Plan } from '@/common/types'

interface PackageLimits {
  budget: number
  priceMonthly: number
  commissionRate: number
  teamSize: number
  cities: number
  visibility: number
  autoWarningEnabled: boolean
  autoWarningDays: number
}

interface OwnPackage {
  id: string
  name: string
  priceMonthly: number
  commissionRate: number
  visibility: number
  features: string[]
  status: 'active' | 'paused'
}

const systemPackageNames = plans.map((plan) => plan.name.toLowerCase())

export function isSystemPackageName(name: string): boolean {
  return systemPackageNames.includes(name.trim().toLowerCase())
}

const ownPackageForm: OwnPackage = {
  id: '',
  name: '',
  priceMonthly: 0,
  commissionRate: 0,
  visibility: 0,
  features: [],
  status: 'active',
}

export function MyPackage() {
  const { profile, isGlobal } = useScope()

  if (isGlobal || !profile.packageName) {
    return (
      <Card className="mx-auto mt-16 max-w-lg">
        <CardBody>
          <EmptyState
            title="No package assigned"
            description="The global scope has no system package. Switch to a country admin workspace (Nepal or India) to view and configure your package."
          />
        </CardBody>
      </Card>
    )
  }

  const tier = profile.packageName
  const plan = plans.find((p) => p.name === tier)

  if (!plan) {
    return (
      <Card className="mx-auto mt-16 max-w-lg">
        <CardBody>
          <EmptyState title="Package not found" description="No system package is assigned to this admin." />
        </CardBody>
      </Card>
    )
  }

  const [limits, setLimits, resetLimits] = useLocalStorage<PackageLimits>(`sewa-direct:plan-limits-admin-${plan.id}`, {
    budget: packageBudgets[plan.name],
    priceMonthly: plan.priceMonthly,
    commissionRate: plan.commissionRate,
    teamSize: plan.teamSize,
    cities: plan.cities,
    visibility: plan.visibility,
    autoWarningEnabled: true,
    autoWarningDays: 7,
  })

  const [ownPackages, setOwnPackages] = useLocalStorage<OwnPackage[]>(`sewa-direct-own-packages-${plan.id}`, [])
  const [saved, setSaved] = useState(false)
  const [editing, setEditing] = useState<OwnPackage | 'new' | null>(null)
  const [nameError, setNameError] = useState('')

  const activeOwn = ownPackages.filter((pkg) => pkg.status === 'active').length

  const update = (key: keyof PackageLimits, value: number | boolean) => {
    setLimits((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const openForm = (pkg: OwnPackage | 'new') => {
    setNameError('')
    setEditing(pkg)
  }

  const saveOwn = (draft: OwnPackage) => {
    if (isSystemPackageName(draft.name)) {
      setNameError(`"${draft.name}" is a system package name. Choose a different name for your selling package.`)
      return
    }
    const duplicate = ownPackages.some(
      (pkg) => pkg.id !== draft.id && pkg.name.trim().toLowerCase() === draft.name.trim().toLowerCase(),
    )
    if (duplicate) {
      setNameError(`You already have a selling package named "${draft.name}".`)
      return
    }
    setNameError('')
    if (draft.id) {
      setOwnPackages((prev) => prev.map((pkg) => (pkg.id === draft.id ? draft : pkg)))
    } else {
      setOwnPackages((prev) => [...prev, { ...draft, id: `op-${Date.now()}` }])
    }
    setEditing(null)
  }

  const removeOwn = (id: string) => {
    setOwnPackages((prev) => prev.filter((pkg) => pkg.id !== id))
  }

  return (
    <div>
      <PageHeader
        title={`My Package — ${plan.name}`}
        description="You sell services under this single system package. Set your limits and define your own selling packages below."
        actions={
          <div className="flex items-center gap-2">
            <Badge tone="info">Assigned: {plan.name}</Badge>
            <Badge tone="success">System package</Badge>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">Allocated budget</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{formatCurrency(limits.budget)}</p>
          <p className="mt-1 text-xs text-muted">{plan.priceMonthly === 0 ? 'Free plan' : `${plan.name} · $${plan.priceMonthly}/mo`}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">Commission rate</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{limits.commissionRate}%</p>
          <p className="mt-1 text-xs text-muted">Applied on every service sale</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">Visibility boost</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{limits.visibility}%</p>
          <p className="mt-1 text-xs text-muted">Search ranking boost for your services</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">Your selling packages</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{activeOwn}</p>
          <p className="mt-1 text-xs text-muted">{ownPackages.length} defined · {ownPackages.length - activeOwn} paused</p>
        </Card>
      </section>

      <Card className="mt-4">
        <CardHeader title="My package limits & pricing" subtitle="The system package you hold — customize how you sell under it." />
        <CardBody>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Budget & Pricing</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input label="Total budget (allocated)" type="number" value={String(limits.budget)}
              onChange={(event) => update('budget', Number(event.target.value))} />
            <Input label="Price (USD / month)" type="number" value={String(limits.priceMonthly)}
              onChange={(event) => update('priceMonthly', Number(event.target.value))} />
            <Input label="Commission rate (%)" type="number" value={String(limits.commissionRate)}
              onChange={(event) => update('commissionRate', Number(event.target.value))} />
            <Input label="Visibility boost (%)" type="number" value={String(limits.visibility)}
              onChange={(event) => update('visibility', Number(event.target.value))} />
          </div>

          <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">Plan Limits</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="Team size" type="number" value={String(limits.teamSize)}
              onChange={(event) => update('teamSize', Number(event.target.value))} />
            <Input label="Service cities" type="number" value={String(limits.cities)}
              onChange={(event) => update('cities', Number(event.target.value))} />
            <div className="flex items-center justify-between rounded-xl border border-line px-4 py-2.5">
              <div>
                <p className="text-sm font-medium text-ink">Auto warning enabled</p>
                <p className="text-xs text-muted">Warn members before expiry or suspension</p>
              </div>
              <Toggle checked={limits.autoWarningEnabled} onChange={(value) => update('autoWarningEnabled', value)} label="Auto warning enabled" />
            </div>
            <Input label="Auto warning days before" type="number" value={String(limits.autoWarningDays)}
              onChange={(event) => update('autoWarningDays', Number(event.target.value))} />
          </div>

          <div className="mt-5 flex items-center gap-3">
            <Button onClick={() => setSaved(true)}>Save changes</Button>
            <Button variant="secondary" onClick={resetLimits}>Reset to defaults</Button>
            {saved ? <Badge tone="success">Saved</Badge> : null}
          </div>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader
          title="Your selling packages"
          subtitle="Define the packages your customers buy. System package names are reserved and cannot be reused."
          action={<Button onClick={() => openForm('new')}>Add package</Button>}
        />
        <CardBody>
          <div className="mb-4 flex flex-wrap gap-1.5">
            <span className="text-xs text-muted">Reserved system names:</span>
            {plans.map((planItem) => (
              <Badge key={planItem.id} tone="neutral">{planItem.name}</Badge>
            ))}
          </div>

          {ownPackages.length === 0 ? (
            <EmptyState
              title="No selling packages yet"
              description="Define your own packages to start selling services under your system package."
              action={<Button onClick={() => openForm('new')}>Add your first package</Button>}
            />
          ) : (
            <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
              {ownPackages.map((pkg) => (
                <div key={pkg.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{pkg.name}</p>
                      <Badge tone={pkg.status === 'active' ? 'success' : 'neutral'}>{pkg.status}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      ${pkg.priceMonthly}/mo · {pkg.commissionRate}% commission · {pkg.visibility}% visibility{' '}
                      {pkg.features.length > 0 ? `· ${pkg.features.join(', ')}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => openForm(pkg)}>Edit</Button>
                    <Button variant="secondary" onClick={() => removeOwn(pkg.id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <OwnPackageModal
        editing={editing}
        nameError={nameError}
        onClose={() => setEditing(null)}
        onSave={saveOwn}
        plan={plan}
      />
    </div>
  )
}

function OwnPackageModal({
  editing,
  nameError,
  onClose,
  onSave,
  plan,
}: {
  editing: OwnPackage | 'new' | null
  nameError: string
  onClose: () => void
  onSave: (pkg: OwnPackage) => void
  plan: Plan
}) {
  if (!editing) return null

  const isNew = editing === 'new'
  return (
    <OwnForm
      key={isNew ? 'new' : editing.id}
      initial={isNew ? ownPackageForm : editing}
      nameError={nameError}
      onClose={onClose}
      onSave={onSave}
      plan={plan}
    />
  )
}

function OwnForm({
  initial,
  nameError,
  onClose,
  onSave,
  plan,
}: {
  initial: OwnPackage
  nameError: string
  onClose: () => void
  onSave: (pkg: OwnPackage) => void
  plan: Plan
}) {
  const [draft, setDraft] = useState<OwnPackage>(initial)
  const [featureText, setFeatureText] = useState(initial.features.join(', '))

  const patch = (patch: Partial<OwnPackage>) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <Modal
      open
      onClose={onClose}
      title={draft.id ? `Edit "${draft.name}"` : 'New selling package'}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ ...draft, features: featureText.split(',').map((f) => f.trim()).filter(Boolean) })}>
            {draft.id ? 'Save changes' : 'Create package'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-xs text-muted">
          Offered under your system package <span className="font-semibold text-ink">{plan.name}</span>. You cannot use the
          system package names — they are reserved globally.
        </p>
        <Input
          label="Package name"
          placeholder="e.g. Weekend Care Premium"
          value={draft.name}
          error={nameError}
          onChange={(event) => patch({ name: event.target.value })}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Price (USD / month)" type="number" value={String(draft.priceMonthly)}
            onChange={(event) => patch({ priceMonthly: Number(event.target.value) })} />
          <Input label="Commission rate (%)" type="number" value={String(draft.commissionRate)}
            onChange={(event) => patch({ commissionRate: Number(event.target.value) })} />
        </div>
        <Input label="Visibility boost (%)" type="number" value={String(draft.visibility)}
          onChange={(event) => patch({ visibility: Number(event.target.value) })} />
        <Input label="Features (comma separated)" placeholder="24/7 support, Priority matching, Dedicated manager"
          value={featureText} onChange={(event) => setFeatureText(event.target.value)} />
        <Select
          label="Status"
          value={draft.status}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'paused', label: 'Paused' },
          ]}
          onChange={(event) => patch({ status: event.target.value as OwnPackage['status'] })}
        />
      </div>
    </Modal>
  )
}