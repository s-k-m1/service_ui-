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
import { auditLog } from '@/superadmin/data/ops'
import { scopeMatchesCountry } from '@/common/utils/scope'
import { useScope } from '@/common/context/ScopeContext'
import type { AuditEntry, TableColumn } from '@/common/types'

export function Audit() {
  const { country } = useScope()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState('all')
  const [rows, setRows] = useState<AuditEntry[]>(auditLog)
  const [editing, setEditing] = useState<AuditEntry | null>(null)
  const sort = useSort<AuditEntry>(
    [
      { value: 'timestamp', label: 'Timestamp', compare: (a, b) => a.timestamp.localeCompare(b.timestamp) },
      { value: 'actor', label: 'Actor', compare: (a, b) => a.actor.localeCompare(b.actor) },
      { value: 'action', label: 'Action', compare: (a, b) => a.action.localeCompare(b.action) },
      { value: 'resource', label: 'Resource', compare: (a, b) => a.resource.localeCompare(b.resource) },
    ],
    'timestamp',
    'desc',
  )

  const filtered = useMemo(() => {
    const base = rows.filter((entry) => {
      const matchesCountry = !country || scopeMatchesCountry(entry.scope, country)
      const matchesQuery =
        query === '' ||
        entry.actor.toLowerCase().includes(query.toLowerCase()) ||
        entry.action.toLowerCase().includes(query.toLowerCase()) ||
        entry.resource.toLowerCase().includes(query.toLowerCase())
      const matchesResult = result === 'all' || entry.result === result
      return matchesCountry && matchesQuery && matchesResult
    })
    return sortRows(base, sort.options, sort.key, sort.direction)
  }, [query, result, country, rows, sort.key, sort.direction])

  const handleSave = (id: string, patch: Partial<AuditEntry>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  const handleDelete = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id))

  const columns: TableColumn<AuditEntry>[] = [
    { key: 'timestamp', header: 'Timestamp', render: (row) => <span className="whitespace-nowrap text-ink">{row.timestamp}</span> },
    {
      key: 'actor',
      header: 'Actor',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.actor}</p>
          <p className="text-xs text-muted">{row.role}</p>
        </div>
      ),
    },
    { key: 'action', header: 'Action', render: (row) => <Badge tone="info">{row.action}</Badge> },
    { key: 'resource', header: 'Resource' },
    { key: 'scope', header: 'Scope', render: (row) => <Badge tone="neutral">{row.scope}</Badge> },
    { key: 'ip', header: 'IP Address', render: (row) => <span className="font-mono text-xs text-muted">{row.ip}</span> },
    {
      key: 'result',
      header: 'Result',
      render: (row) => <Badge tone={row.result === 'success' ? 'success' : 'danger'}>{row.result}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <RowActions onEdit={() => setEditing(row)} onDelete={() => handleDelete(row.id)} confirmText="Delete log entry" />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Audit Log"
        description="Immutable log of critical actions — admin logins, refunds, suspensions, permission changes."
        actions={
          <Button
            onClick={() => {
              const header = 'id,timestamp,actor,role,action,resource,scope,ip,result'
              const lines = filtered.map((entry) =>
                [entry.id, entry.timestamp, entry.actor, entry.role, entry.action, entry.resource, entry.scope, entry.ip, entry.result].join(','),
              )
              const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv' })
              const link = document.createElement('a')
              link.href = URL.createObjectURL(blob)
              link.download = 'audit-trail.csv'
              link.click()
              URL.revokeObjectURL(link.href)
            }}
          >
            Export audit trail
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search actor, action, resource..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <Select
          value={result}
          onChange={(event) => setResult(event.target.value)}
          options={[
            { value: 'all', label: 'All results' },
            { value: 'success', label: 'Success' },
            { value: 'denied', label: 'Denied' },
          ]}
        />
        <SortControl
          options={sort.options}
          value={sort.key}
          onChange={sort.setKey}
          direction={sort.direction}
          onDirectionChange={sort.setDirection}
        />
        <span className="ml-auto text-sm text-muted">{filtered.length} of {rows.length} entries</span>
      </div>

      <Card>
        <Table columns={columns} rows={filtered} rowKey={(row) => row.id} />
      </Card>

      <EditAuditModal
        entry={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) handleSave(editing.id, patch)
          setEditing(null)
        }}
      />
    </div>
  )
}

function EditAuditModal({
  entry,
  onClose,
  onSave,
}: {
  entry: AuditEntry | null
  onClose: () => void
  onSave: (patch: Partial<AuditEntry>) => void
}) {
  const [result, setResult] = useState<'success' | 'denied'>(entry?.result ?? 'success')
  const [resource, setResource] = useState(entry?.resource ?? '')

  useEffect(() => {
    if (entry) {
      setResult(entry.result)
      setResource(entry.resource)
    }
  }, [entry])

  return (
    <Modal
      open={entry !== null}
      onClose={onClose}
      title={`Edit audit entry — ${entry?.actor ?? ''}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ result, resource })}>Save changes</Button>
        </>
      }
    >
      {entry ? (
        <div className="space-y-4">
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            {entry.timestamp} · {entry.action} · {entry.scope} · {entry.ip}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Result"
              value={result}
              onChange={(event) => setResult(event.target.value as 'success' | 'denied')}
              options={[
                { value: 'success', label: 'Success' },
                { value: 'denied', label: 'Denied' },
              ]}
            />
            <Input label="Resource" value={resource} onChange={(event) => setResource(event.target.value)} />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}