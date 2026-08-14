import { useEffect, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Avatar } from '@/common/components/ui/Avatar'
import { Input } from '@/common/components/ui/Input'
import { Modal } from '@/common/components/ui/Modal'
import { Select } from '@/common/components/ui/Select'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import {
  allAdmins,
  bulkCreateInvites,
  deleteAdminRow,
  isSuperAdmin,
  saveAdminRow,
  SUPER_ADMIN_ROLE,
} from '@/superadmin/data/admins'
import { CreateAdminModal } from '@/superadmin/components/CreateAdminModal'
import { scaleModel } from '@/superadmin/data/scale'
import { compactNumber } from '@/common/utils/format'
import { scopeMatchesCountry } from '@/common/utils/scope'
import { useScope } from '@/common/context/ScopeContext'
import type { AdminUser, TableColumn } from '@/common/types'

const hierarchyColors = ['#dc143c', '#f59e0b', '#55606a', '#8b5cf6', '#22c55e']

const roleTemplates = [
  {
    role: 'City / Ward Ops',
    usedBy: '49,949',
    scope: 'Own city only',
    permissions: ['Read providers', 'Read bookings', 'Approve service start', 'Resolve disputes', 'Export city report'],
  },
  {
    role: 'District Ops',
    usedBy: '40',
    scope: 'Own district',
    permissions: ['All city rights', 'Manage districts', 'Suspend local provider', 'Assign city admins'],
  },
  {
    role: 'State Ops',
    usedBy: '8',
    scope: 'Own state',
    permissions: ['All district rights', 'State analytics', 'KY C review', 'Commission view'],
  },
  {
    role: 'Country Ops',
    usedBy: '2',
    scope: 'Own country',
    permissions: ['All state rights', 'Country finance', 'Pricing override', 'KYC approve', 'Suspend state admin'],
  },
]

const sensitiveActions = [
  { action: 'Suspend a country', who: 'Mr. SKM only', extra: '2FA + second approval' },
  { action: 'Change package pricing', who: 'Mr. SKM only', extra: 'Audit logged' },
  { action: 'Add / remove country', who: 'Mr. SKM only', extra: 'Maintenance window' },
  { action: 'Approve state admin', who: 'Country Admin', extra: 'Within own country' },
  { action: 'Refund above ₹50,000', who: 'Country Finance Admin', extra: 'Escalation to Mr. SKM' },
]

export function Admins() {
  const { country } = useScope()
  const [createOpen, setCreateOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [rows, setRows] = useState<AdminUser[]>(allAdmins)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const s = scaleModel.admins

  useEffect(() => {
    setRows(country ? allAdmins().filter((admin) => scopeMatchesCountry(admin.scope, country)) : allAdmins())
  }, [country])

  const sort = useSort<AdminUser>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'role', label: 'Role', compare: (a, b) => a.role.localeCompare(b.role) },
      { value: 'scope', label: 'Location Scope', compare: (a, b) => a.scope.localeCompare(b.scope) },
      { value: 'lastLogin', label: 'Last Login', compare: (a, b) => a.lastLogin.localeCompare(b.lastLogin) },
    ],
    'name',
  )
  const visibleAdmins = sortRows(
    rows
      .filter((row) => roleFilter === 'all' || row.role === roleFilter)
      .filter((row) => statusFilter === 'all' || row.status === statusFilter),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleSave = (id: string, patch: Partial<AdminUser>) => {
    setRows((prev) => {
      const next = prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
      const updated = next.find((row) => row.id === id)
      if (updated) saveAdminRow(updated)
      return next
    })
  }
  const handleDelete = (id: string) => {
    deleteAdminRow(id)
    setRows((prev) => prev.filter((row) => row.id !== id))
  }
  const refresh = () => setRows(allAdmins().filter((admin) => (country ? scopeMatchesCountry(admin.scope, country) : true)))

  const columns: TableColumn<AdminUser>[] = [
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
    {
      key: 'role',
      header: 'Role',
      render: (row) =>
        isSuperAdmin(row) ? (
          <span className="flex items-center gap-1.5">
            <Badge tone="danger">{row.role}</Badge>
            <span className="text-xs text-muted">👑 single</span>
          </span>
        ) : (
          <Badge tone="info">{row.role}</Badge>
        ),
    },
    {
      key: 'scope',
      header: 'Location Scope',
      render: (row) => (
        <span className="flex flex-wrap items-center gap-1">
          <Badge tone="neutral">{row.scope}</Badge>
          {row.packageName ? <Badge tone="warning">{row.packageName}</Badge> : null}
        </span>
      ),
    },
    {
      key: 'twoFa',
      header: '2FA',
      render: (row) => <Badge tone={row.twoFa ? 'success' : 'warning'}>{row.twoFa ? 'Enabled' : 'Required'}</Badge>,
    },
    { key: 'lastLogin', header: 'Last Login' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : row.status === 'invited' ? 'info' : 'danger'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        isSuperAdmin(row) ? (
          <span className="block text-right text-xs text-muted">Locked — reserved</span>
        ) : (
          <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete admin" />
        ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Admin & Role Hierarchy"
        description={`${compactNumber(s.total)} admins manage ${compactNumber(scaleModel.users.total)} users and ${compactNumber(scaleModel.providers.total)} providers — each admin is scoped to their shard.`}
        actions={
          <>
            <Badge tone="success">2FA compliance {s.twoFaCompliance}%</Badge>
            <Button onClick={() => setCreateOpen(true)}>Create admin</Button>
            <Button variant="secondary" onClick={() => setInviteOpen(true)}>Bulk invite</Button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Total admins" value={compactNumber(s.total)} note={country ? `${country} scope` : 'Across both countries'} />
        <AdminStat label="Nepal" value={compactNumber(s.np)} note="5 levels of hierarchy" />
        <AdminStat label="India" value={compactNumber(s.in)} note="5 levels of hierarchy" />
        <AdminStat label="City-level" value={compactNumber(s.hierarchy[4].count)} note="Operate within own city" />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Hierarchy & Sharding" subtitle="Each level sees only its own segment" />
          <CardBody className="space-y-3">
            {s.hierarchy.map((level, index) => {
              const width = Math.max(12, 100 - index * 17)
              return (
                <div key={level.role} className="flex items-center gap-4">
                  <span className="w-32 shrink-0 text-sm font-medium text-ink">{level.role}</span>
                  <div className="flex-1">
                    <div className="h-4 overflow-hidden rounded-md" style={{ width: `${width}%`, backgroundColor: hierarchyColors[index] }} />
                  </div>
                  <span className="w-20 shrink-0 text-right text-sm font-semibold text-ink">{compactNumber(level.count)}</span>
                  <span className="hidden w-44 shrink-0 text-xs text-muted lg:block">{level.note}</span>
                </div>
              )
            })}
            <p className="rounded-lg bg-surface p-3 text-xs leading-relaxed text-muted">
              49,949 city admins spread across Nepal and India mean each admin manages roughly{' '}
              {Math.round(scaleModel.users.total / s.hierarchy[4].count).toLocaleString()} users — work is small per admin, scale is achieved by sharding.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Role Templates" subtitle="Onboard thousands of admins in one bulk action" />
          <CardBody className="space-y-3">
            {roleTemplates.map((template) => (
              <div key={template.role} className="rounded-xl border border-line p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{template.role}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-xs text-muted">{template.scope}</span>
                    <Badge tone="info">{template.usedBy} admins</Badge>
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {template.permissions.map((permission) => (
                    <span key={permission} className="rounded-md bg-surface px-2 py-0.5 text-xs text-ink">{permission}</span>
                  ))}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </section>

      <Card className="mt-4">
        <CardHeader title="Sensitive Action Control" subtitle="Who can touch what — enforced centrally" />
        <CardBody>
          <div className="divide-y divide-line">
            {sensitiveActions.map((item) => (
              <div key={item.action} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-sm font-medium text-ink">{item.action}</span>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-muted">{item.extra}</span>
                  <Badge tone={item.who === 'Mr. SKM only' ? 'danger' : 'info'}>{item.who}</Badge>
                </span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader
          title="Key Admins (segment sample)"
          subtitle="Full directory holds 50,000 records — search-first only"
          action={<Badge tone="neutral">{compactNumber(s.total)} total · showing {visibleAdmins.length}</Badge>}
        />
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3">
          <Select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All roles' },
              ...roleTemplates.map((template) => ({ value: template.role, label: template.role })),
            ]}
            className="w-auto"
          />
          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'active', label: 'Active' },
              { value: 'invited', label: 'Invited' },
              { value: 'suspended', label: 'Suspended' },
            ]}
            className="w-auto"
          />
          <SortControl
            options={sort.options}
            value={sort.key}
            onChange={sort.setKey}
            direction={sort.direction}
            onDirectionChange={sort.setDirection}
          />
        </div>
        <Table columns={columns} rows={visibleAdmins} rowKey={(row) => row.id} />

        <EditAdminModal
          admin={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            if (editing) handleSave(editing.id, patch)
            setEditing(null)
          }}
        />
      </Card>

      <BulkInviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} defaultCountry={country ?? 'Nepal'} onCreated={refresh} />

      <CreateAdminModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={refresh} />
    </div>
  )
}

function EditAdminModal({
  admin,
  onClose,
  onSave,
}: {
  admin: AdminUser | null
  onClose: () => void
  onSave: (patch: Partial<AdminUser>) => void
}) {
  const [role, setRole] = useState(admin?.role ?? 'City / Ward Ops')
  const [status, setStatus] = useState(admin?.status ?? 'active')
  const [twoFa, setTwoFa] = useState(admin?.twoFa ?? false)

  useEffect(() => {
    if (admin) {
      setRole(admin.role)
      setStatus(admin.status)
      setTwoFa(admin.twoFa)
    }
  }, [admin])

  return (
    <Modal
      open={admin !== null}
      onClose={onClose}
      title={`Edit admin — ${admin?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ role, status, twoFa })}>Save changes</Button>
        </>
      }
    >
      {admin ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {admin.email} · {admin.scope} · last login {admin.lastLogin}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              options={[
                ...roleTemplates.map((template) => ({ value: template.role, label: template.role })),
                { value: 'Country Admin', label: 'Country Admin' },
                { value: 'State Admin', label: 'State Admin' },
                { value: 'Package Admin', label: 'Package Admin' },
              ]}
            />
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as AdminUser['status'])}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'invited', label: 'Invited' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
            <Select
              label="2FA"
              value={twoFa ? 'enabled' : 'required'}
              onChange={(event) => setTwoFa(event.target.value === 'enabled')}
              options={[
                { value: 'enabled', label: 'Enabled' },
                { value: 'required', label: 'Required' },
              ]}
            />
          </div>
          <p className="rounded-lg bg-primary-50 p-2.5 text-xs text-primary-900">
            {SUPER_ADMIN_ROLE} cannot be assigned — the role stays reserved for Mr. SKM.
          </p>
        </div>
      ) : null}
    </Modal>
  )
}

function BulkInviteModal({
  open,
  onClose,
  defaultCountry,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  defaultCountry: string
  onCreated: () => void
}) {
  const [role, setRole] = useState('City / Ward Ops')
  const [country, setCountry] = useState(defaultCountry)
  const [count, setCount] = useState('500')
  const [created, setCreated] = useState(0)

  useEffect(() => {
    if (open) {
      setCountry(defaultCountry)
      setCreated(0)
    }
  }, [open, defaultCountry])

  const create = () => {
    const createdCount = bulkCreateInvites(role, country, Number(count) || 0)
    setCreated(createdCount.length)
    onCreated()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bulk invite admins"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={create} disabled={!(Number(count) > 0)}>
            {created > 0 ? `${created} invites created` : `Create ${Number(count) || 0} invites`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Onboarding 50,000 admins happens via templates + bulk invites, not per-record entry. Each invite carries a
          prefilled role, scope, and permission set from the template. Invites appear instantly in the admin directory
          with status <span className="font-medium text-ink">invited</span>.
        </p>
        {created > 0 ? (
          <div className="rounded-xl bg-primary-50 p-3 text-xs text-primary-900">
            {created} {role} invites created for {country}. 2FA is mandatory at first login.
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Role template"
            options={roleTemplates.map((template) => ({ value: template.role, label: template.role }))}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <Select
            label="Country"
            options={[
              { value: 'Nepal', label: '🇳🇵 Nepal' },
              { value: 'India', label: '🇮🇳 India' },
            ]}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
          <Input label="Number of invites" type="number" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <Input label="List upload (.csv)" placeholder="name, email, city — optional; generates dummy distribution when empty" />
        <div className="rounded-xl border border-dashed border-primary-300 bg-primary-50 p-3 text-xs text-primary-800">
          {`This will create ${Number(count) || 0} ${role} invites for ${country} with the template permission set. 2FA is mandatory at first login.`}
        </div>
      </div>
    </Modal>
  )
}

function AdminStat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  )
}