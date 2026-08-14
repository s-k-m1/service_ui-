import type { DonutDatum } from '@/common/types'

interface DonutChartProps {
  data: DonutDatum[]
  size?: number
  thickness?: number
  centerLabel?: string
}

export function DonutChart({ data, size = 180, thickness = 22, centerLabel }: DonutChartProps) {
  const total = data.reduce((sum, datum) => sum + datum.value, 0)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius

  let offset = 0

  return (
    <div className="relative inline-flex items-center justify-center" role="img" aria-label="Donut chart">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-surface)"
          strokeWidth={thickness}
        />
        {data.map((datum) => {
          const fraction = datum.value / total
          const dash = fraction * circumference
          const circle = (
            <circle
              key={datum.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={datum.color}
              strokeWidth={thickness}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
            />
          )
          offset += dash
          return circle
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-ink">{centerLabel ?? total}</span>
        <span className="text-xs text-muted">total</span>
      </div>
    </div>
  )
}