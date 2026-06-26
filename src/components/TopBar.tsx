import { Pause, Play, RefreshCw } from 'lucide-react'
import type { TimeRange } from '../types'

interface TopBarProps {
  siteId: string
  range: TimeRange
  autoRefresh: boolean
  loading: boolean
  updatedAt?: string
  onSiteChange: (siteId: string) => void
  onRangeChange: (range: TimeRange) => void
  onAutoRefreshChange: (value: boolean) => void
  onRefresh: () => void
}

const ranges: Array<{ label: string; value: TimeRange }> = [
  { label: '今日', value: 'today' },
  { label: '昨日', value: 'yesterday' },
  { label: '近 7 天', value: 'last_7_days' },
  { label: '近 30 天', value: 'last_30_days' },
]

export function TopBar({
  siteId,
  range,
  autoRefresh,
  loading,
  updatedAt,
  onSiteChange,
  onRangeChange,
  onAutoRefreshChange,
  onRefresh,
}: TopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div>
          <p className="text-sm font-medium text-teal-700">流量监控</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">网站实时流量看板</h1>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <select
            value={siteId}
            onChange={(event) => onSiteChange(event.target.value)}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 shadow-sm outline-none focus:border-teal-500"
          >
            <option value="main-site">主站 www.example.com</option>
            <option value="docs-site">文档站 docs.example.com</option>
            <option value="shop-site">商城 shop.example.com</option>
          </select>

          <div className="grid grid-cols-4 rounded-md border border-slate-300 bg-slate-50 p-1">
            {ranges.map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => onRangeChange(item.value)}
                className={`h-8 min-w-16 rounded px-2 text-sm ${
                  range === item.value ? 'bg-white font-medium text-slate-950 shadow-sm' : 'text-slate-500'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onAutoRefreshChange(!autoRefresh)}
            title={autoRefresh ? '暂停自动刷新' : '开启自动刷新'}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 shadow-sm hover:bg-slate-50"
          >
            {autoRefresh ? <Pause size={16} /> : <Play size={16} />}
            {autoRefresh ? '自动刷新' : '已暂停'}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            title="手动刷新"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-teal-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            刷新
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-3 text-xs text-slate-500 lg:px-6">
        {updatedAt ? `最后更新：${updatedAt}` : '正在加载最新数据'}
      </div>
    </header>
  )
}
