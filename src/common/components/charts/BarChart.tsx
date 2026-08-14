import type { BarDatum } from '@/common/types'

interface BarChartProps {
  data: BarDatum[]
  height?: number
  barColor?: string
}

export function BarChart({ data, height = 220, barColor = 'var(--color-primary-500)' }: BarChartProps) {
  const max = Math.max(...data.map((datum) => datum.value)) * 1.1

  return (
    <div className="flex w-full items-end gap-2" style={{ height }} role="img" aria-label="Bar chart">
      {data.map((datum) => {
        const barHeight = (datum.value / max) * (height - 24)
        return (
          <div key={datum.label} className="flex flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[10px] font-medium text-muted">{datum.value}</span>
            <div
              className="w-full max-w-10 rounded-t-md transition-all hover:opacity-80"
              style={{
                height: barHeight,
                backgroundColor: datum.color ?? barColor,
              }}
              title={`${datum.label}: ${datum.value}`}
            />
            <span className="text-[10px] text-muted">{datum.label}</span>
          </div>
        )
      })}
    </div>
  )
}