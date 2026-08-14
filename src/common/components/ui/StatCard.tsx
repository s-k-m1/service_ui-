import { cn } from '@/common/utils/cn'
import type { Metric } from '@/common/types'
import { compactNumber, formatCurrency, formatCurrencyWith, formatNumber, formatPercent } from '@/common/utils/format'
import { Card } from './Card'
import { Badge } from './Badge'

interface StatCardProps {
  metric: Metric
  icon?: React.ReactNode
  className?: string
}

export function StatCard({ metric, icon, className }: StatCardProps) {
  const formattedValue =
    metric.format === 'currency'
      ? metric.currencySymbol
        ? formatCurrencyWith(metric.value, metric.currencySymbol)
        : formatCurrency(metric.value)
      : metric.format === 'percent'
        ? formatPercent(metric.value)
        : metric.compact
          ? compactNumber(metric.value)
          : formatNumber(metric.value)

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted">{metric.label}</span>
        {icon ? (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="text-2xl font-semibold tracking-tight text-ink">
          {formattedValue}
        </span>
        <Badge tone={metric.trend === 'up' ? 'success' : 'danger'}>
          {metric.trend === 'up' ? '↑' : '↓'} {Math.abs(metric.delta).toFixed(1)}%
        </Badge>
      </div>
      <p className="mt-1 text-xs text-muted">vs last month</p>
    </Card>
  )
}