import { cn } from '@/common/utils/cn'

interface LogoMarkProps {
  className?: string
}

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-violet-700 shadow-sm shadow-primary-200/60 ring-1 ring-primary-600/10',
        className ?? 'h-9 w-9',
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="none" aria-hidden>
        <path
          d="M17.1 6c-1.9-1.3-4.6-1.5-6.2-.1-1.5 1.3-1.3 3.1.7 4.1 2.6 1.2 3.9 2.6 3.9 4.3 0 1.8-1.2 3.1-3.1 3.1-1.4 0-2.6-.5-3.6-1.4"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M18.4 2.8 19 4l1.2.6-1.2.6-.6 1.2-.6-1.2-1.2-.6 1.2-.6z"
          fill="rgba(255,255,255,0.92)"
        />
      </svg>
    </span>
  )
}

interface LogoProps {
  light?: boolean
  className?: string
  markClassName?: string
}

export function Logo({ light = false, className, markClassName }: LogoProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className={cn('h-9 w-9', markClassName)} />
      <span
        className={cn(
          'text-lg font-semibold tracking-tight',
          light ? 'text-white' : 'text-ink',
        )}
      >
        Sewa Direct
      </span>
    </span>
  )
}