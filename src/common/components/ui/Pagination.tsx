import { Button } from '@/common/components/ui/Button'
import { cn } from '@/common/utils/cn'

export const PAGE_SIZE = 10

interface PaginationProps {
  page: number
  pageCount: number
  total: number
  label?: string
  pageSize?: number
  className?: string
  onPage: (page: number) => void
}

export function Pagination({
  page,
  pageCount,
  total,
  label = 'records',
  pageSize = PAGE_SIZE,
  className,
  onPage,
}: PaginationProps) {
  const safePage = Math.min(page, pageCount)
  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1
  const to = Math.min(safePage * pageSize, total)

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3', className)}>
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total} {label}
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" disabled={safePage <= 1} onClick={() => onPage(safePage - 1)}>
          ← Previous
        </Button>
        <span className="text-xs text-muted">
          Page {safePage} of {pageCount}
        </span>
        <Button size="sm" variant="secondary" disabled={safePage >= pageCount} onClick={() => onPage(safePage + 1)}>
          Next →
        </Button>
      </div>
    </div>
  )
}
