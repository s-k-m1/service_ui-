import { useScope, workspaceOptions, type Workspace } from '@/common/context/ScopeContext'
import { GlobeIcon } from '@/common/components/icons'
import { cn } from '@/common/utils/cn'

export function ScopeSwitcher() {
  const { workspace, setWorkspace, country } = useScope()

  return (
    <div className="relative flex items-center">
      <GlobeIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <select
        aria-label="Workspace scope"
        value={workspace}
        onChange={(event) => setWorkspace(event.target.value as Workspace)}
        className={cn(
          'h-9 appearance-none rounded-lg border bg-white pl-9 pr-8 text-sm font-medium outline-none transition-colors',
          country
            ? 'border-primary-300 bg-primary-50 text-primary-700'
            : 'border-line text-ink hover:border-primary-300',
        )}
      >
        {workspaceOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        width="12"
        height="12"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
      >
        <path fill="currentColor" d="M8 11L2 5h12z" />
      </svg>
    </div>
  )
}