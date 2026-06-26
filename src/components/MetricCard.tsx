import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { MetricItem } from '../types'

interface MetricCardProps {
  metric: MetricItem
}

const formatMetricValue = (metric: MetricItem) => {
  if (metric.key === 'duration') {
    const minutes = Math.floor(metric.value / 60)
    const seconds = metric.value % 60
    return `${minutes}:${String(seconds).padStart(2, '0')}`
  }

  return metric.value.toLocaleString('zh-CN')
}

export function MetricCard({ metric }: MetricCardProps) {
  const isPositive = metric.trend === 'up'

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{metric.label}</p>
          <div className="mt-2 flex items-end gap-1">
            <strong className="text-2xl font-semibold tracking-normal text-slate-950">
              {formatMetricValue(metric)}
            </strong>
            {metric.unit && metric.key !== 'duration' ? (
              <span className="pb-1 text-sm text-slate-500">{metric.unit}</span>
            ) : null}
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
            isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(metric.change)}%
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-400">较昨日同期</p>
    </section>
  )
}
