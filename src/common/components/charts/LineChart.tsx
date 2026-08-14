import { useId } from 'react'
import type { SeriesPoint } from '@/common/types'

interface LineChartProps {
  data: SeriesPoint[]
  height?: number
  strokeColor?: string
  showArea?: boolean
}

export function LineChart({
  data,
  height = 220,
  strokeColor = 'var(--color-primary-600)',
  showArea = true,
}: LineChartProps) {
  const gradientId = useId()
  const width = 600

  const max = Math.max(...data.map((point) => point.value)) * 1.1
  const min = Math.min(...data.map((point) => point.value)) * 0.9

  const points = data.map((point, index) => {
    const x = (index / (data.length - 1)) * width
    const y = height - ((point.value - min) / (max - min)) * height
    return { x, y }
  })

  const path = points.map((point, i) => `${i === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')
  const areaPath = `${path} L${width},${height} L0,${height} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} role="img" aria-label="Line chart">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((fraction) => (
        <line
          key={fraction}
          x1="0"
          x2={width}
          y1={height * fraction}
          y2={height * fraction}
          stroke="var(--color-line)"
          strokeDasharray="4 4"
        />
      ))}

      {showArea ? <path d={areaPath} fill={`url(#${gradientId})`} /> : null}
      <path d={path} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {points.map((point, i) => (
        <circle key={i} cx={point.x} cy={point.y} r="3.5" fill="white" stroke={strokeColor} strokeWidth="2" />
      ))}
    </svg>
  )
}