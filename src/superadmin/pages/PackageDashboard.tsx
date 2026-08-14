import { useEffect, useMemo, useState } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link, useParams } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Avatar } from '@/common/components/ui/Avatar'
import { Input } from '@/common/components/ui/Input'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { Tabs } from '@/common/components/ui/Tabs'
import { Toggle } from '@/common/components/ui/Toggle'
import { ProgressBar } from '@/common/components/ui/ProgressBar'
import { DonutChart } from '@/common/components/charts/DonutChart'
import { EmptyState } from '@/common/components/ui/EmptyState'
import { CreateAdminModal } from '@/superadmin/components/CreateAdminModal'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { plans } from '@/superadmin/data/finance'
import { adminsOf, membersOf, packageBudgets } from '@/superadmin/data/packages'
import { subscriptionStatusTone, humanize } from '@/common/utils/status'
import { formatCurrency } from '@/common/utils/format'
import { evaluateMember, formatDate, toDateInputValue, todayIso } from '@/common/utils/subscription'
import type {
  DonutDatum,
  PackageAdmin,
  PackageMember,
  Plan,
  SubscriptionStatus,
  TableColumn,
} from '@/common/types'

const memberTypeTone = {
  Customer: 'success',
  Provider: 'info',
  Business: 'warning',
} as const

type EvaluatedMember = PackageMember & { reason?: string; daysLeft: number }

const statusColors: Record<string, string> = {
  active: '#22c55e',
  trial: '#0ea5e9',
  grace: '#f59e0b',
  cancelled: '#9ca1a6',
  expired: '#6b7075',
  suspended: '#ef4444',
}

type MemberPatch = Partial<
  Pick<PackageMember, 'status' | 'amount' | 'place' | 'nextBilling' | 'autoWarning' | 'expiresAt' | 'graceUntil' | 'autoRenew'>
>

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

export function PackageDashboard() {
  const { tier } = useParams()
  const plan = plans.find((p) => p.name.toLowerCase() === tier?.toLowerCase())
  const [tab, setTab] = useState('members')

  if (!plan) {
    return (
      <Card className="mx-auto mt-16 max-w-lg">
        <CardBody>
          <EmptyState
            title="Package not found"
            description="The package you are looking for does not exist."
            action={<ButtonLink to={href('/packages')}>Back to packages</ButtonLink>}
          />
        </CardBody>
      </Card>
    )
  }

  const [memberStates, setMemberStates] = useLocalStorage<Record<string, MemberPatch>>(
    `pkg-members-${plan.id}`,
    {},
  )
  const [limits, setLimits, resetLimits] = useLocalStorage<PackageLimits>(`sewa-direct:plan-limits-sa-${plan.id}`, {
    budget: packageBudgets[plan.name],
    priceMonthly: plan.priceMonthly,
    commissionRate: plan.commissionRate,
    teamSize: plan.teamSize,
    cities: plan.cities,
    visibility: plan.visibility,
    autoWarningEnabled: true,
    autoWarningDays: 7,
  })

  const members = membersOf(plan.name).map((member) => ({
    ...member,
    ...memberStates[member.id],
  }))
  const [adminVersion, setAdminVersion] = useState(0)
  const [inviteAdminOpen, setInviteAdminOpen] = useState(false)
  const admins = useMemo(() => adminsOf(plan.name), [plan.name, adminVersion])

  const updateMember = (memberId: string, patch: MemberPatch) => {
    setMemberStates((prev) => ({ ...prev, [memberId]: { ...prev[memberId], ...patch } }))
  }

  const now = new Date()
  const evaluated = members.map((member) => ({
    ...member,
    ...evaluateMember(member, now, limits.autoWarningDays),
  }))

  const active = evaluated.filter((m) => m.status === 'active')
  const suspended = evaluated.filter((m) => m.status === 'suspended')
  const expiringSoon = evaluated.filter((m) => m.status === 'active' && m.daysLeft <= limits.autoWarningDays)
  const payments = members.reduce((sum, m) => sum + m.amount, 0)
  const utilization = limits.budget > 0 ? Math.min(100, Math.round((payments / limits.budget) * 100)) : 0

  const donutData: DonutDatum[] = Object.entries(
    evaluated.reduce<Record<string, number>>((acc, m) => {
      acc[m.status] = (acc[m.status] ?? 0) + 1
      return acc
    }, {}),
  )
    .map(([label, value]) => ({ label: humanize(label), value, color: statusColors[label] ?? '#9ca1a6' }))
    .filter((d) => d.value > 0)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-bold text-white"
            style={{ backgroundColor: plan.color }}
          >
            {plan.name[0]}
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{plan.name} Package</h1>
            <p className="mt-0.5 text-sm text-muted">
              {plan.priceMonthly === 0 ? 'Free' : `$${plan.priceMonthly}/mo`} · {limits.commissionRate}% commission · {limits.visibility}% visibility · {limits.teamSize === 999 ? 'Unlimited' : limits.teamSize} team · {limits.cities === 999 ? 'All' : limits.cities} cities
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <ButtonLink to={href('/packages')}>All packages</ButtonLink>
          <Button onClick={() => setInviteAdminOpen(true)}>Invite admin</Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">Total Budget</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{formatCurrency(limits.budget)}</p>
          <div className="mt-3">
            <div className="mb-1.5 flex justify-between text-xs text-muted">
              <span>Utilized</span>
              <span className="font-medium text-ink">{utilization}%</span>
            </div>
            <ProgressBar value={payments} max={limits.budget || 1} color={utilization > 80 ? '#ef4444' : 'var(--color-primary-500)'} />
          </div>
        </Card>
        <StatTile label="Total Payments" value={formatCurrency(payments)} sub="billed this cycle" />
        <StatTile label="Total Users" value={String(members.length)} sub={`${active.length} active · ${suspended.length} suspended`} />
        <StatTile label="Expiring Soon" value={String(expiringSoon.length)} sub={`within ${limits.autoWarningDays} days (auto-warning)`} />
      </section>

      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-primary-900">
          <span className="font-semibold">Auto-Suspend Engine</span>
          <span className="text-primary-800/80">
            {' '}
            — subscriptions expire at <code className="rounded bg-white px-1.5 py-0.5 text-xs">{formatDate(todayIso())}</code>{' '}
            evaluated live. Members stay in grace ({limits.autoWarningDays} d warning) and are automatically suspended after
            grace elapses.
          </span>
        </div>
        <Badge tone="info" className="shrink-0">
          {limits.autoWarningEnabled ? `${expiringSoon.length} warnings queued` : 'auto-warning disabled'}
        </Badge>
      </div>

      <Card className="mt-4">
        <CardHeader title="Member Status Breakdown" subtitle="Active, trial, grace, suspended, cancelled and expired members" />
        <CardBody className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-12">
          <DonutChart data={donutData} size={160} centerLabel={String(members.length)} />
          <ul className="grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
            {donutData.map((item) => (
              <li key={item.label} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm">
                <span className="flex items-center gap-2 text-muted">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.label}
                </span>
                <span className="font-medium text-ink">{item.value}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <Tabs
          className="px-4 pt-2"
          items={[
            { key: 'members', label: 'Subscribed Users', count: members.length },
            { key: 'admins', label: 'Package Admins', count: admins.length },
            { key: 'limits', label: 'Budget & Limits' },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab === 'members' ? (
          <MembersTab members={evaluated} onUpdate={updateMember} autoWarningDays={limits.autoWarningDays} />
        ) : null}
        {tab === 'admins' ? <AdminsTab admins={admins} plan={plan} /> : null}
        {tab === 'limits' ? (
          <LimitsTab plan={plan} limits={limits} setLimits={setLimits} resetLimits={resetLimits} />
        ) : null}
      </Card>

      <CreateAdminModal
        open={inviteAdminOpen}
        onClose={() => setInviteAdminOpen(false)}
        defaultCountryCode="np"
        defaultTier={plan.name}
        defaultLevel="package"
        onCreated={() => setAdminVersion((prev) => prev + 1)}
      />
    </div>
  )
}

function StatTile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </Card>
  )
}

function MembersTab({
  members,
  onUpdate,
  autoWarningDays,
}: {
  members: EvaluatedMember[]
  onUpdate: (memberId: string, patch: MemberPatch) => void
  autoWarningDays: number
}) {
  const [editing, setEditing] = useState<EvaluatedMember | null>(null)

  const daysBadge = (daysLeft: number) => {
    if (daysLeft < 0) return <span className="font-medium text-red-600">overdue {Math.abs(daysLeft)}d</span>
    if (daysLeft === 0) return <span className="font-medium text-red-600">expires today</span>
    if (daysLeft <= autoWarningDays) return <span className="font-medium text-amber-600">expires in {daysLeft}d</span>
    return <span className="text-muted">expires in {daysLeft}d</span>
  }

  const columns: TableColumn<EvaluatedMember>[] = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <div className="mt-0.5">
              <Badge tone={memberTypeTone[row.type]}>{row.type}</Badge>
            </div>
          </div>
        </div>
      ),
    },
    { key: 'place', header: 'Place' },
    { key: 'joined', header: 'Joined' },
    {
      key: 'expiresAt',
      header: 'Expires',
      render: (row) =>
        row.package === 'Free' || !row.expiresAt ? (
          '—'
        ) : (
          <div>
            <p className="font-medium text-ink">{formatDate(row.expiresAt)}</p>
            <p className="text-xs text-muted">grace until {formatDate(row.graceUntil)}</p>
          </div>
        ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (row.amount > 0 ? formatCurrency(row.amount) : '—'),
    },
    { key: 'bookings', header: 'Bookings', align: 'right' },
    { key: 'spend', header: 'Spend', align: 'right', render: (row) => formatCurrency(row.spend) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div>
          <Badge tone={subscriptionStatusTone[row.status]}>{humanize(row.status)}</Badge>
          {row.reason ? <p className="mt-1 max-w-[240px] text-xs leading-snug text-muted">{row.reason}</p> : null}
          {row.package !== 'Free' && row.expiresAt ? <div className="mt-0.5 text-xs">{daysBadge(row.daysLeft)}</div> : null}
        </div>
      ),
    },
    {
      key: 'autoWarning',
      header: 'Auto Warning',
      align: 'center',
      render: (row) => (
        <div className="flex justify-center">
          <Toggle
            label={`Auto warning for ${row.name}`}
            checked={row.autoWarning}
            onChange={(value) => onUpdate(row.id, { autoWarning: value })}
          />
        </div>
      ),
    },
    {
      key: 'suspend',
      header: 'Suspend / Activate',
      align: 'center',
      render: (row) => (
        <div className="flex justify-center">
          {row.status === 'active' ? (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onUpdate(row.id, { status: 'suspended' })}
            >
              Suspend
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className="border-emerald-500 text-emerald-600 hover:bg-emerald-50"
              onClick={() => onUpdate(row.id, { status: 'active' })}
            >
              Activate
            </Button>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => setEditing(row)}>Edit</Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Table columns={columns} rows={members} rowKey={(row) => row.id} />
      {editing ? (
        <EditMemberModal
          key={editing.id}
          member={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            onUpdate(editing.id, patch)
            setEditing(null)
          }}
        />
      ) : null}
    </>
  )
}

const statusOptions: { value: SubscriptionStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'trial', label: 'Trial' },
  { value: 'grace', label: 'Grace' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
]

function EditMemberModal({
  member,
  onClose,
  onSave,
}: {
  member: EvaluatedMember
  onClose: () => void
  onSave: (patch: MemberPatch) => void
}) {
  const [status, setStatus] = useState<SubscriptionStatus>(member.status)
  const [amount, setAmount] = useState(String(member.amount))
  const [place, setPlace] = useState(member.place)
  const [expiresAt, setExpiresAt] = useState(toDateInputValue(member.expiresAt))
  const [graceUntil, setGraceUntil] = useState(toDateInputValue(member.graceUntil))
  const [autoRenew, setAutoRenew] = useState(member.autoRenew)
  const [autoWarning, setAutoWarning] = useState(member.autoWarning)

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit member — ${member.name}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() =>
              onSave({
                status,
                amount: Number(amount) || 0,
                place,
                expiresAt,
                graceUntil,
                autoRenew,
                autoWarning,
              })
            }
          >
            Save changes
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Account status</label>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as SubscriptionStatus)}
            className="h-10 w-full appearance-none rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-primary-500 focus:outline-none"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <Input
          label="Billing amount"
          type="number"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <Input label="Place" value={place} onChange={(event) => setPlace(event.target.value)} />
        <Input
          label="Expires on (auto-suspend after grace)"
          type="date"
          value={expiresAt}
          onChange={(event) => setExpiresAt(event.target.value)}
        />
        <Input
          label="Grace period ends"
          type="date"
          value={graceUntil}
          onChange={(event) => setGraceUntil(event.target.value)}
        />
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
          <div>
            <p className="text-sm font-medium text-ink">Auto renew</p>
            <p className="text-xs text-muted">Automatically extend the subscription at expiry</p>
          </div>
          <Toggle checked={autoRenew} onChange={setAutoRenew} label="Auto renew" />
        </div>
        <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
          <div>
            <p className="text-sm font-medium text-ink">Auto warning</p>
            <p className="text-xs text-muted">Automatically warn this user before expiry or suspension</p>
          </div>
          <Toggle checked={autoWarning} onChange={setAutoWarning} label="Auto warning" />
        </div>
      </div>
    </Modal>
  )
}

const packagePermissionOptions = ['Members', 'Bookings', 'KYC', 'Finance', 'Marketing', 'Reports']

function AdminsTab({ admins, plan }: { admins: PackageAdmin[]; plan: Plan }) {
  const [editing, setEditing] = useState<PackageAdmin | null>(null)
  const [permOverrides, setPermOverrides] = useLocalStorage<Record<string, string[]>>('sewa-direct:pkg-admin-permissions', {})

  const mergedAdmins = admins.map((admin) => ({
    ...admin,
    permissions: permOverrides[admin.id] ?? admin.permissions,
  }))

  const columns: TableColumn<PackageAdmin>[] = [
    {
      key: 'name',
      header: 'Admin',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{row.name}</p>
            <p className="text-xs text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'place', header: 'Place' },
    {
      key: 'permissions',
      header: 'Permissions',
      render: (row) => (
        <div className="flex max-w-[260px] flex-wrap gap-1">
          {row.permissions.map((permission) => (
            <Badge key={permission} tone="info">{permission}</Badge>
          ))}
        </div>
      ),
    },
    { key: 'lastActive', header: 'Last Active' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'danger'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => setEditing(row)}>Edit permissions</Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Table columns={columns} rows={mergedAdmins} rowKey={(row) => row.id} />
      <EditAdminModal
        admin={editing}
        plan={plan}
        onClose={() => setEditing(null)}
        onSave={(permissions) => {
          if (editing) {
            setPermOverrides((prev) => ({ ...prev, [editing.id]: permissions }))
          }
          setEditing(null)
        }}
      />
    </>
  )
}

function EditAdminModal({
  admin,
  plan,
  onClose,
  onSave,
}: {
  admin: PackageAdmin | null
  plan: Plan
  onClose: () => void
  onSave: (permissions: string[]) => void
}) {
  const [selected, setSelected] = useState<string[]>(admin?.permissions ?? [])

  useEffect(() => {
    setSelected(admin?.permissions ?? [])
  }, [admin])

  const toggle = (permission: string) => {
    setSelected((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission],
    )
  }

  return (
    <Modal
      open={admin !== null}
      onClose={onClose}
      title={`Permissions — ${admin?.name ?? ''}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave(selected)}>Save permissions</Button>
        </>
      }
    >
      {admin ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Package</p>
              <p className="mt-1 font-medium text-ink">{plan.name}</p>
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Place</p>
              <p className="mt-1 font-medium text-ink">{admin.place}</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Assign permissions</p>
            <div className="flex flex-wrap gap-2">
              {packagePermissionOptions.map((permission) => (
                <label
                  key={permission}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    selected.includes(permission)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-line text-ink hover:border-primary-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(permission)}
                    onChange={() => toggle(permission)}
                    className="h-3.5 w-3.5 accent-primary-600"
                  />
                  {permission}
                </label>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function LimitsTab({
  plan,
  limits,
  setLimits,
  resetLimits,
}: {
  plan: Plan
  limits: PackageLimits
  setLimits: React.Dispatch<React.SetStateAction<PackageLimits>>
  resetLimits: () => void
}) {
  const [saved, setSaved] = useState(false)

  const update = (key: keyof PackageLimits, value: number | boolean) => {
    setLimits((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  return (
    <CardBody>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Budget & Pricing</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Total budget (allocated)"
          type="number"
          value={String(limits.budget)}
          onChange={(event) => update('budget', Number(event.target.value))}
        />
        <Input
          label="Price (USD / month)"
          type="number"
          value={String(limits.priceMonthly)}
          onChange={(event) => update('priceMonthly', Number(event.target.value))}
        />
        <Input
          label="Commission rate (%)"
          type="number"
          value={String(limits.commissionRate)}
          onChange={(event) => update('commissionRate', Number(event.target.value))}
        />
        <Input
          label="Visibility boost (%)"
          type="number"
          value={String(limits.visibility)}
          onChange={(event) => update('visibility', Number(event.target.value))}
        />
      </div>

      <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">Plan Limits</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          label="Team size"
          type="number"
          value={String(limits.teamSize)}
          onChange={(event) => update('teamSize', Number(event.target.value))}
        />
        <Input
          label="Service cities"
          type="number"
          value={String(limits.cities)}
          onChange={(event) => update('cities', Number(event.target.value))}
        />
        <div className="flex items-center justify-between rounded-xl border border-line px-4 py-2.5">
          <div>
            <p className="text-sm font-medium text-ink">Auto warning enabled</p>
            <p className="text-xs text-muted">Warn members before expiry or suspension</p>
          </div>
          <Toggle
            checked={limits.autoWarningEnabled}
            onChange={(value) => update('autoWarningEnabled', value)}
            label="Auto warning enabled"
          />
        </div>
        <Input
          label="Auto warning days before"
          type="number"
          value={String(limits.autoWarningDays)}
          onChange={(event) => update('autoWarningDays', Number(event.target.value))}
        />
      </div>

      <div className="mt-6">
        <p className="mb-2 text-sm font-semibold text-ink">Package features</p>
        <div className="flex flex-wrap gap-2">
          {plan.features.map((feature) => (
            <label
              key={feature}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink transition-colors hover:border-primary-300 has-checked:border-primary-500 has-checked:bg-primary-50"
            >
              <input type="checkbox" defaultChecked className="h-3.5 w-3.5 accent-primary-600" />
              {feature}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Button onClick={() => setSaved(true)}>Save changes</Button>
        <Button variant="secondary" onClick={resetLimits}>Reset to defaults</Button>
        {saved ? <Badge tone="success">Saved</Badge> : null}
      </div>
    </CardBody>
  )
}

function ButtonLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:bg-surface"
    >
      {children}
    </Link>
  )
}