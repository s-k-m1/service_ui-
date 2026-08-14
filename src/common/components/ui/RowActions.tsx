import { useEffect, useRef, useState } from 'react'
import { cn } from '@/common/utils/cn'

function EditIcon({ className }: { className?: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M11.3 1.7l3 3L5 14H2v-3l9.3-9.3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M2 4h12M6 4V2h4v2M4 4l.6 9.2A1 1 0 0 0 5.6 14h4.8a1 1 0 0 0 1-.8L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface RowActionsProps {
  onEdit?: () => void
  onDelete?: () => void
  confirmText?: string
}

export function RowActions({ onEdit, onDelete, confirmText = 'Confirm delete' }: RowActionsProps) {
  const [confirming, setConfirming] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleDeleteClick = () => {
    if (!onDelete) return
    if (confirming) {
      setConfirming(false)
      if (timerRef.current) clearTimeout(timerRef.current)
      onDelete()
      return
    }
    setConfirming(true)
    timerRef.current = setTimeout(() => setConfirming(false), 3000)
  }

  return (
    <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          title="Edit"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted transition-colors hover:border-primary-300 hover:text-primary-600"
        >
          <EditIcon />
        </button>
      ) : null}
      {onDelete ? (
        <button
          type="button"
          onClick={handleDeleteClick}
          title={confirming ? confirmText : 'Delete'}
          className={cn(
            'inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-white px-2 text-xs font-medium transition-colors',
            confirming
              ? 'border-red-300 bg-red-50 text-red-700'
              : 'text-muted hover:border-red-300 hover:text-red-600',
          )}
        >
          <TrashIcon />
          {confirming ? 'Sure?' : null}
        </button>
      ) : null}
    </div>
  )
}
