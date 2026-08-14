import { cn } from '@/common/utils/cn'

interface ProgressBarProps {
  value: number
  max?: number
  color?: string
  className?: string
}

export function ProgressBar({ value, max = 100, color = 'var(--color-primary-500)', className }: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface', className)}>
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${percent}%`, backgroundColor: color }}
      />
    </div>
  )
}