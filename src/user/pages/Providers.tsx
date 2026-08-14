import { useMemo, useState } from 'react'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Badge } from '@/common/components/ui/Badge'
import { Avatar } from '@/common/components/ui/Avatar'
import { providers } from '@/superadmin/data/people'
import type { Provider } from '@/common/types/people'

const kycTone: Record<Provider['kyc'], 'neutral' | 'success' | 'warning' | 'danger' | 'info'> = {
  verified: 'success',
  pending: 'warning',
  under_review: 'info',
  rejected: 'danger',
  suspended: 'danger',
  expired: 'neutral',
}

export function Providers() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const categories = useMemo(() => Array.from(new Set(providers.map((provider) => provider.category))).sort(), [])

  const visible = useMemo(() => {
    return providers.filter((provider) => {
      const matchesCategory = category === 'all' || provider.category === category
      const matchesQuery =
        query === '' ||
        provider.name.toLowerCase().includes(query.toLowerCase()) ||
        provider.city.toLowerCase().includes(query.toLowerCase()) ||
        provider.category.toLowerCase().includes(query.toLowerCase())
      return matchesCategory && matchesQuery
    })
  }, [query, category])

  return (
    <div className="px-6 py-8 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Verified providers</h1>
      <p className="mt-1 text-sm text-muted">
        {visible.length} professionals available — all KYC-verified and rated by real customers.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search name, city, category…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <Select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          options={[
            { value: 'all', label: 'All categories' },
            ...categories.map((cat) => ({ value: cat, label: cat })),
          ]}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((provider) => (
          <div key={provider.id} className="rounded-2xl border border-line bg-white p-4 transition-colors hover:border-primary-300">
            <div className="flex items-center gap-3">
              <Avatar name={provider.name} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{provider.name}</p>
                <p className="truncate text-xs text-muted">{provider.category} · {provider.city}</p>
              </div>
              <Badge tone="success">{provider.rating}★</Badge>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <Badge tone={kycTone[provider.kyc]}>KYC {provider.kyc.replace('_', ' ')}</Badge>
              <Badge tone="neutral">{provider.reviews} reviews</Badge>
              <Badge tone="neutral">{provider.jobs} jobs</Badge>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <p className="text-xs text-muted">{provider.experience} experience</p>
              <button className="rounded-xl bg-primary-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary-700">
                Book
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}