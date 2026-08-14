import { useState } from 'react'
import { Select } from '@/common/components/ui/Select'
import { cn } from '@/common/utils/cn'

export interface SortOption<T> {
  value: string
  label: string
  compare: (a: T, b: T) => number
}

export function sortRows<T>(rows: T[], options: SortOption<T>[], key: string, direction: 'asc' | 'desc'): T[] {
  const option = options.find((o) => o.value === key)
  if (!option || rows.length < 2) return rows
  const factor = direction === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => option.compare(a, b) * factor)
}

interface SortControlProps<T> {
  options: SortOption<T>[]
  value: string
  onChange: (key: string) => void
  direction: 'asc' | 'desc'
  onDirectionChange: (direction: 'asc' | 'desc') => void
  className?: string
}

export function SortControl<T>({ options, value, onChange, direction, onDirectionChange, className }: SortControlProps<T>) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <Select
        aria-label="Sort by"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        options={options.map((option) => ({ value: option.value, label: option.label }))}
        className="h-9 w-auto text-xs"
      />
      <button
        type="button"
        onClick={() => onDirectionChange(direction === 'asc' ? 'desc' : 'asc')}
        title={direction === 'asc' ? 'Ascending — click for descending' : 'Descending — click for ascending'}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-sm text-muted transition-colors hover:border-primary-300 hover:text-primary-600"
      >
        {direction === 'asc' ? '↑' : '↓'}
      </button>
    </div>
  )
}

export function useSort<T>(options: SortOption<T>[], initialKey: string, initialDirection: 'asc' | 'desc' = 'asc') {
  const [key, setKey] = useState(initialKey)
  const [direction, setDirection] = useState<'asc' | 'desc'>(initialDirection)
  return { key, setKey, direction, setDirection, options }
}