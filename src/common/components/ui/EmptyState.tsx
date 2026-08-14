import { cn } from '@/common/utils/cn'

interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-12 text-center', className)}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 5h16M4 12h16M4 19h10"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {description ? <p className="max-w-xs text-sm text-muted">{description}</p> : null}
      {action}
    </div>
  )
}