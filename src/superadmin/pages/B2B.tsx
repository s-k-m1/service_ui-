import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { Table } from '@/common/components/ui/Table'
import { RowActions } from '@/common/components/ui/RowActions'
import { SortControl, sortRows, useSort } from '@/common/components/ui/SortControl'
import { Tabs } from '@/common/components/ui/Tabs'
import { contracts, organizations } from '@/superadmin/data/ops'
import { formatCurrency } from '@/common/utils/format'
import { useScope } from '@/common/context/ScopeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import type { Contract, Organization, PlanTier, TableColumn } from '@/common/types'

const contractStatusTone = {
  active: 'success',
  draft: 'neutral',
  expired: 'warning',
  terminated: 'danger',
} as const

export function B2B() {
  const { country } = useScope()
  const [tab, setTab] = useState('orgs')
  const [orgExtras, setOrgExtras] = useLocalStorage<Organization[]>('sewa-direct:orgs-extras', [])
  const [onboarding, setOnboarding] = useState(false)
  const [orgRows, setOrgRows] = useState<Organization[]>(() => {
    const base = country ? organizations.filter((org) => org.country === country) : organizations
    return base.concat(orgExtras.filter((org) => !country || org.country === country))
  })
  const [contractRows, setContractRows] = useState<Contract[]>(contracts)

  useEffect(() => {
    const base = country ? organizations.filter((org) => org.country === country) : organizations
    setOrgRows(base.concat(orgExtras.filter((org) => !country || org.country === country)))
    setContractRows(contracts)
  }, [country, orgExtras])

  const orgCount = useMemo(
    () => orgExtras.filter((org) => !country || org.country === country).length,
    [orgExtras, country],
  )

  return (
    <div>
      <PageHeader
        title="B2B & Enterprise"
        description="Organizations, branches, staff and recurring service contracts."
        actions={<Button onClick={() => setOnboarding(true)}>Onboard organization</Button>}
      />

      <Card>
        <Tabs
          className="px-4 pt-2"
          items={[
            { key: 'orgs', label: 'Organizations', count: orgRows.length },
            { key: 'contracts', label: 'Contracts', count: contractRows.length },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab === 'orgs' ? (
          <OrganizationsTable rows={orgRows} onRowsChange={setOrgRows} />
        ) : (
          <ContractsTable rows={contractRows} onRowsChange={setContractRows} />
        )}
      </Card>

      <OnboardOrganizationModal
        open={onboarding}
        onClose={() => setOnboarding(false)}
        existing={orgCount}
        onCreate={(org) => {
          setOrgExtras((prev) => [org, ...prev])
          setOnboarding(false)
        }}
      />
    </div>
  )
}

function OnboardOrganizationModal({
  open,
  onClose,
  existing,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  existing: number
  onCreate: (org: Organization) => void
}) {
  const { country } = useScope()
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [branches, setBranches] = useState('1')
  const [staff, setStaff] = useState('5')
  const [plan, setPlan] = useState<PlanTier>('Bronze')

  const valid = name.trim() !== ''

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Onboard organization"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!valid}
            onClick={() =>
              onCreate({
                id: `ORG-${Date.now()}`,
                name: name.trim(),
                type: type.trim() || 'Corporate',
                country: country ?? 'Nepal',
                branches: Math.max(1, Number(branches) || 1),
                staff: Math.max(0, Number(staff) || 0),
                plan,
                status: 'active',
                since: String(new Date().getFullYear()),
              })
            }
          >
            Create organization
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          Onboards an enterprise account in {country ?? 'global'} scope on the {plan} plan ({existing} organizations onboarded this session).
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Organization name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Himalayan Hotels Group" />
          <Input label="Type" value={type} onChange={(event) => setType(event.target.value)} placeholder="e.g. Hospitality" />
          <Input label="Branches" type="number" value={branches} onChange={(event) => setBranches(event.target.value)} />
          <Input label="Staff" type="number" value={staff} onChange={(event) => setStaff(event.target.value)} />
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

function OrganizationsTable({ rows, onRowsChange }: { rows: Organization[]; onRowsChange: (rows: Organization[]) => void }) {
  const [editing, setEditing] = useState<Organization | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const sort = useSort<Organization>(
    [
      { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
      { value: 'branches', label: 'Branches', compare: (a, b) => a.branches - b.branches },
      { value: 'staff', label: 'Staff', compare: (a, b) => a.staff - b.staff },
      { value: 'since', label: 'Since', compare: (a, b) => a.since.localeCompare(b.since) },
    ],
    'name',
  )

  const visible = sortRows(
    rows
      .filter((row) => statusFilter === 'all' || row.status === statusFilter)
      .filter((row) => planFilter === 'all' || (planFilter === 'paid' ? row.plan !== 'Free' : row.plan === 'Free')),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => onRowsChange(rows.filter((row) => row.id !== id))
  const handleSave = (id: string, patch: Partial<Organization>) =>
    onRowsChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<Organization>[] = [
    { key: 'name', header: 'Organization', render: (row) => <span className="font-medium text-ink">{row.name}</span> },
    { key: 'type', header: 'Type' },
    { key: 'country', header: 'Country' },
    { key: 'branches', header: 'Branches', align: 'right' },
    { key: 'staff', header: 'Staff', align: 'right' },
    { key: 'plan', header: 'Plan', render: (row) => <Badge tone="info">{row.plan}</Badge> },
    { key: 'since', header: 'Since' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={row.status === 'active' ? 'success' : 'danger'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete organization" />
      ),
    },
  ]

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3">
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'active', label: 'Active' },
            { value: 'suspended', label: 'Suspended' },
          ]}
          className="w-auto"
        />
        <Select
          value={planFilter}
          onChange={(event) => setPlanFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All plans' },
            { value: 'paid', label: 'Paid plans' },
            { value: 'free', label: 'Free tier' },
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
        <span className="ml-auto text-xs text-muted">{visible.length} of {rows.length} organizations</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <EditOrganizationModal
        organization={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </>
  )
}

function EditOrganizationModal({
  organization,
  onClose,
  onSave,
}: {
  organization: Organization | null
  onClose: () => void
  onSave: (patch: Partial<Organization>) => void
}) {
  const [plan, setPlan] = useState<PlanTier>(organization?.plan ?? 'Free')
  const [status, setStatus] = useState<'active' | 'suspended'>(organization?.status ?? 'active')

  useEffect(() => {
    if (organization) {
      setPlan(organization.plan)
      setStatus(organization.status)
    }
  }, [organization])

  return (
    <Modal
      open={organization !== null}
      onClose={onClose}
      title={`Edit organization — ${organization?.name ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ plan, status })}>Save changes</Button>
        </>
      }
    >
      {organization ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {organization.type} · {organization.country} · {organization.branches} branches · {organization.staff} staff
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Plan"
              value={plan}
              onChange={(event) => setPlan(event.target.value as PlanTier)}
              options={(['Free', 'Bronze', 'Silver', 'Golden', 'Platinum', 'Diamond'] as PlanTier[]).map((p) => ({ value: p, label: p }))}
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

function ContractsTable({ rows, onRowsChange }: { rows: Contract[]; onRowsChange: (rows: Contract[]) => void }) {
  const [editing, setEditing] = useState<Contract | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const sort = useSort<Contract>(
    [
      { value: 'org', label: 'Organization', compare: (a, b) => a.org.localeCompare(b.org) },
      { value: 'start', label: 'Start', compare: (a, b) => a.start.localeCompare(b.start) },
      { value: 'end', label: 'End', compare: (a, b) => a.end.localeCompare(b.end) },
      { value: 'amount', label: 'Contract Value', compare: (a, b) => a.amount - b.amount },
    ],
    'org',
  )

  const visible = sortRows(
    rows.filter((row) => statusFilter === 'all' || row.status === statusFilter),
    sort.options,
    sort.key,
    sort.direction,
  )

  const handleDelete = (id: string) => onRowsChange(rows.filter((row) => row.id !== id))
  const handleSave = (id: string, patch: Partial<Contract>) =>
    onRowsChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))

  const columns: TableColumn<Contract>[] = [
    { key: 'org', header: 'Organization', render: (row) => <span className="font-medium text-ink">{row.org}</span> },
    { key: 'service', header: 'Service' },
    { key: 'branch', header: 'Branch' },
    { key: 'frequency', header: 'Frequency', render: (row) => <Badge tone="info">{row.frequency}</Badge> },
    { key: 'start', header: 'Start' },
    { key: 'end', header: 'End' },
    { key: 'amount', header: 'Contract Value', align: 'right', render: (row) => formatCurrency(row.amount) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone={contractStatusTone[row.status]}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete contract" />
      ),
    },
  ]

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3">
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'active', label: 'Active' },
            { value: 'draft', label: 'Draft' },
            { value: 'expired', label: 'Expired' },
            { value: 'terminated', label: 'Terminated' },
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
        <span className="ml-auto text-xs text-muted">{visible.length} of {rows.length} contracts</span>
      </div>
      <Table columns={columns} rows={visible} rowKey={(row) => row.id} />
      <EditContractModal
        contract={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </>
  )
}

function EditContractModal({
  contract,
  onClose,
  onSave,
}: {
  contract: Contract | null
  onClose: () => void
  onSave: (patch: Partial<Contract>) => void
}) {
  const [status, setStatus] = useState<Contract['status']>(contract?.status ?? 'draft')
  const [amount, setAmount] = useState(String(contract?.amount ?? 0))

  useEffect(() => {
    if (contract) {
      setStatus(contract.status)
      setAmount(String(contract.amount))
    }
  }, [contract])

  return (
    <Modal
      open={contract !== null}
      onClose={onClose}
      title={`Edit contract — ${contract?.org ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ status, amount: Number(amount) || 0 })}>Save changes</Button>
        </>
      }
    >
      {contract ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {contract.service} · {contract.branch} · {contract.frequency} · {contract.start} → {contract.end}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as Contract['status'])}
              options={(['active', 'draft', 'expired', 'terminated'] as Contract['status'][]).map((s) => ({ value: s, label: s }))}
            />
            <Input label="Contract Value" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}