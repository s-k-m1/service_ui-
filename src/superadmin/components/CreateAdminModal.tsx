import { useEffect, useState } from 'react'
import { Modal } from '@/common/components/ui/Modal'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Button } from '@/common/components/ui/Button'
import { Badge } from '@/common/components/ui/Badge'
import { statesOf } from '@/superadmin/data/geo'
import { plans } from '@/superadmin/data/finance'
import { SUPER_ADMIN_ROLE, createAdmin, type AdminDraft } from '@/superadmin/data/admins'
import type { PlanTier } from '@/common/types'

export type AdminLevel = 'country' | 'state' | 'package'

export const adminLevels: { value: AdminLevel; label: string; note: string }[] = [
  { value: 'country', label: 'Country Admin', note: 'Manages the whole country' },
  { value: 'state', label: 'State / Province Admin', note: 'Manages one state / province' },
  { value: 'package', label: 'Package Admin', note: 'Manages a package within a country' },
]

export function CreateAdminModal({
  open,
  onClose,
  defaultCountryCode = 'np',
  defaultTier,
  defaultLevel = 'country',
  onCreated,
}: {
  open: boolean
  onClose: () => void
  defaultCountryCode?: 'np' | 'in'
  defaultTier?: PlanTier
  defaultLevel?: AdminLevel
  onCreated?: () => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [level, setLevel] = useState<AdminLevel>(defaultLevel)
  const [countryCode, setCountryCode] = useState<'np' | 'in'>(defaultCountryCode)
  const [stateCode, setStateCode] = useState('')
  const [tier, setTier] = useState<PlanTier>(defaultTier ?? 'Golden')
  const [status, setStatus] = useState<AdminDraft['status']>('active')
  const [error, setError] = useState('')
  const [createdName, setCreatedName] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setCountryCode(defaultCountryCode)
      setTier(defaultTier ?? 'Golden')
      setLevel(defaultLevel)
      setStateCode('')
      setError('')
      setCreatedName(null)
      setStatus('active')
    }
  }, [open, defaultCountryCode, defaultTier, defaultLevel])

  const stateOptions = statesOf(countryCode)
  const countryName = countryCode === 'np' ? 'Nepal' : 'India'
  const selectedState = stateOptions.find((state) => state.id === stateCode)

  const canSubmit =
    name.trim() !== '' &&
    email.includes('@') &&
    (level !== 'state' || stateCode !== '')

  const submit = () => {
    if (!canSubmit) return
    setError('')
    const scope = level === 'state' ? selectedState?.name ?? countryName : countryName
    const role =
      level === 'country' ? 'Country Admin' : level === 'state' ? 'State Admin' : 'Package Admin'
    const created = createAdmin({
      name,
      email,
      role,
      scope,
      countryCode,
      stateCode: level === 'state' ? stateCode : undefined,
      packageName: tier,
      status,
    })
    if (!created) {
      setError(`The ${SUPER_ADMIN_ROLE} role is reserved and cannot be created.`)
      return
    }
    setCreatedName(created.name)
    onCreated?.()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create admin"
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">Created admins become active immediately</span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={submit} disabled={!canSubmit}>
              {createdName ? 'Create another' : 'Create admin'}
            </Button>
          </div>
        </div>
      }
    >
      {createdName ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-primary-50 p-4 text-sm text-primary-900">
            <p className="font-semibold text-ink">{createdName} created</p>
            <p className="mt-1 text-xs">
              {level === 'state' ? 'State admin' : level === 'package' ? 'Package admin' : 'Country admin'} ·{' '}
              {countryName} · {tier} package · status {status}. They appear in the admin directory and package dashboard.
            </p>
          </div>
          <Button variant="secondary" onClick={submit} disabled={!canSubmit}>
            Create another
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
            <span className="text-lg">👑</span>
            <div>
              <p className="text-sm font-semibold text-ink">Super Admin is reserved</p>
              <p className="mt-0.5 text-xs text-muted">
                Only one Super Admin exists (Mr. SKM, Global). The {SUPER_ADMIN_ROLE} role cannot be assigned, edited or
                deleted. Create country, state / province, or package admins below.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Full name" placeholder="e.g. Hari Thapa" value={name} onChange={(event) => setName(event.target.value)} />
            <Input label="Email" placeholder="admin@sewadirect.app" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>

          <Select
            label="Admin level"
            value={level}
            onChange={(event) => setLevel(event.target.value as AdminLevel)}
            options={adminLevels.map((item) => ({ value: item.value, label: `${item.label} — ${item.note}` }))}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Country"
              value={countryCode}
              onChange={(event) => {
                setCountryCode(event.target.value as 'np' | 'in')
                setStateCode('')
              }}
              options={[
                { value: 'np', label: '🇳🇵 Nepal' },
                { value: 'in', label: '🇮🇳 India' },
              ]}
            />
            {level === 'state' ? (
              <Select
                label="State / Province"
                value={stateCode}
                onChange={(event) => setStateCode(event.target.value)}
                options={[
                  { value: '', label: 'Select state / province…' },
                  ...stateOptions.map((state) => ({ value: state.id, label: state.name })),
                ]}
              />
            ) : (
              <Select
                label="Package (tier)"
                value={tier}
                onChange={(event) => setTier(event.target.value as PlanTier)}
                options={plans.map((plan) => ({
                  value: plan.name,
                  label: `${plan.name} — ${plan.priceMonthly === 0 ? 'Free' : `$${plan.priceMonthly}/mo`}`,
                }))}
              />
            )}
          </div>

          {level === 'state' ? (
            <Select
              label="Package (tier)"
              value={tier}
              onChange={(event) => setTier(event.target.value as PlanTier)}
              options={plans.map((plan) => ({
                value: plan.name,
                label: `${plan.name} — ${plan.priceMonthly === 0 ? 'Free' : `$${plan.priceMonthly}/mo`}`,
              }))}
            />
          ) : null}

          <Select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value as AdminDraft['status'])}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'invited', label: 'Invited' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />

          {error ? <Badge tone="danger">{error}</Badge> : null}
        </div>
      )}
    </Modal>
  )
}