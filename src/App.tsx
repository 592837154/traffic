import type { EChartsOption } from 'echarts'
import { Activity, AlertTriangle, Clock, Globe2, MonitorSmartphone, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { getDashboardData } from './api/dashboard'
import { Chart } from './components/Chart'
import { MetricCard } from './components/MetricCard'
import { Panel } from './components/Panel'
import { TopBar } from './components/TopBar'
import { useDashboardStore } from './store/dashboardStore'
import type { DashboardData, QueryParams } from './types'

const numberFormat = new Intl.NumberFormat('zh-CN')

function App() {
  const { siteId, range, autoRefresh, refreshToken, setSiteId, setRange, setAutoRefresh, refreshNow } =
    useDashboardStore()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const params = useMemo<QueryParams>(() => ({ siteId, range }), [siteId, range])

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const nextData = await getDashboardData(params)
      setData(nextData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '数据加载失败')
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    void loadData()
  }, [loadData, refreshToken])

  useEffect(() => {
    if (!autoRefresh) return
    const timer = window.setInterval(() => {
      void loadData()
    }, 15000)
    return () => window.clearInterval(timer)
  }, [autoRefresh, loadData])

  const trendOption = useMemo<EChartsOption>(() => {
    const trend = data?.trend ?? []
    return {
      color: ['#0f766e', '#2563eb', '#f59e0b'],
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 8, data: ['PV', 'UV', '在线访客'] },
      grid: { left: 8, right: 16, top: 42, bottom: 16, containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: trend.map((item) => item.time) },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#e2e8f0' } } },
      series: [
        { name: 'PV', type: 'line', smooth: true, areaStyle: { opacity: 0.08 }, data: trend.map((item) => item.pv) },
        { name: 'UV', type: 'line', smooth: true, data: trend.map((item) => item.uv) },
        { name: '在线访客', type: 'line', smooth: true, data: trend.map((item) => item.online) },
      ],
    }
  }, [data?.trend])

  const sourceOption = useMemo<EChartsOption>(() => {
    const sources = data?.sources ?? []
    return {
      color: ['#0f766e'],
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 8, right: 16, top: 8, bottom: 8, containLabel: true },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e2e8f0' } } },
      yAxis: { type: 'category', data: sources.map((item) => item.name) },
      series: [{ type: 'bar', barWidth: 14, data: sources.map((item) => item.visits), borderRadius: [0, 4, 4, 0] }],
    }
  }, [data?.sources])

  const deviceOption = useMemo<EChartsOption>(() => {
    const devices = data?.devices ?? []
    return {
      color: ['#0f766e', '#2563eb', '#f59e0b'],
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, left: 'center' },
      series: [
        {
          type: 'pie',
          radius: ['48%', '70%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          label: { formatter: '{b}\n{d}%' },
          data: devices,
        },
      ],
    }
  }, [data?.devices])

  return (
    <div className="min-h-screen bg-slate-100">
      <TopBar
        siteId={siteId}
        range={range}
        autoRefresh={autoRefresh}
        loading={loading}
        updatedAt={data?.summary.updatedAt}
        onSiteChange={setSiteId}
        onRangeChange={setRange}
        onAutoRefreshChange={setAutoRefresh}
        onRefresh={refreshNow}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        {error ? (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {(data?.summary.metrics ?? []).map((metric) => (
            <MetricCard key={metric.key} metric={metric} />
          ))}
        </div>

        {!data && !error ? (
          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            正在加载监控数据...
          </div>
        ) : null}

        {data ? (
          <>
            <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
              <Panel
                title="访问趋势"
                action={
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Activity size={14} />
                    15 秒轮询
                  </span>
                }
              >
                <Chart option={trendOption} height={320} />
              </Panel>

              <Panel
                title="实时状态"
                action={
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    正常
                  </span>
                }
              >
                <div className="grid gap-3">
                  <StatusRow icon={<Users size={18} />} label="活跃会话" value="1,284" />
                  <StatusRow icon={<Clock size={18} />} label="P95 响应时间" value="284 ms" />
                  <StatusRow icon={<Globe2 size={18} />} label="可用区域" value="32 个" />
                  <StatusRow icon={<MonitorSmartphone size={18} />} label="移动端占比" value="58%" />
                </div>
              </Panel>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <Panel title="流量来源">
                <Chart option={sourceOption} height={280} />
              </Panel>

              <Panel title="设备占比">
                <Chart option={deviceOption} height={280} />
              </Panel>

              <Panel title="地域排行">
                <div className="space-y-4">
                  {data.regions.map((region) => (
                    <div key={region.province}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">{region.province}</span>
                        <span className="text-slate-500">{numberFormat.format(region.visits)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-teal-600" style={{ width: `${region.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)]">
              <Panel title="热门页面">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead className="text-xs uppercase text-slate-400">
                      <tr className="border-b border-slate-100">
                        <th className="px-3 py-3 font-medium">页面</th>
                        <th className="px-3 py-3 font-medium">PV</th>
                        <th className="px-3 py-3 font-medium">UV</th>
                        <th className="px-3 py-3 font-medium">平均时长</th>
                        <th className="px-3 py-3 font-medium">跳出率</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.pages.map((page) => (
                        <tr key={page.path} className="border-b border-slate-100 last:border-0">
                          <td className="px-3 py-3">
                            <div className="font-medium text-slate-800">{page.title}</div>
                            <div className="text-xs text-slate-400">{page.path}</div>
                          </td>
                          <td className="px-3 py-3 text-slate-700">{numberFormat.format(page.pv)}</td>
                          <td className="px-3 py-3 text-slate-700">{numberFormat.format(page.uv)}</td>
                          <td className="px-3 py-3 text-slate-700">{page.avgDuration}</td>
                          <td className="px-3 py-3 text-slate-700">{page.bounceRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>

              <Panel title="异常告警">
                <div className="space-y-3">
                  {data.alerts.map((alert) => (
                    <article key={alert.id} className="rounded-md border border-slate-200 p-3">
                      <div className="flex items-start gap-3">
                        <AlertTriangle
                          size={18}
                          className={
                            alert.level === 'critical'
                              ? 'text-rose-600'
                              : alert.level === 'warning'
                                ? 'text-amber-600'
                                : 'text-sky-600'
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="truncate text-sm font-semibold text-slate-900">{alert.title}</h3>
                            <span className="shrink-0 text-xs text-slate-400">{alert.time}</span>
                          </div>
                          <p className="mt-1 text-sm leading-5 text-slate-500">{alert.description}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </Panel>
            </div>

            <Panel title="实时访客事件" className="mt-4">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead className="text-xs uppercase text-slate-400">
                    <tr className="border-b border-slate-100">
                      <th className="px-3 py-3 font-medium">时间</th>
                      <th className="px-3 py-3 font-medium">城市</th>
                      <th className="px-3 py-3 font-medium">来源</th>
                      <th className="px-3 py-3 font-medium">设备</th>
                      <th className="px-3 py-3 font-medium">页面</th>
                      <th className="px-3 py-3 font-medium">行为</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.visitors.map((visitor) => (
                      <tr key={visitor.id} className="border-b border-slate-100 last:border-0">
                        <td className="px-3 py-3 text-slate-500">{visitor.time}</td>
                        <td className="px-3 py-3 text-slate-700">{visitor.city}</td>
                        <td className="px-3 py-3 text-slate-700">{visitor.source}</td>
                        <td className="px-3 py-3 text-slate-700">{visitor.device}</td>
                        <td className="px-3 py-3 font-mono text-xs text-slate-500">{visitor.page}</td>
                        <td className="px-3 py-3 text-slate-800">{visitor.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        ) : null}
      </main>
    </div>
  )
}

interface StatusRowProps {
  icon: React.ReactNode
  label: string
  value: string
}

function StatusRow({ icon, label, value }: StatusRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-slate-50 px-3 py-3">
      <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
        <span className="text-teal-700">{icon}</span>
        <span>{label}</span>
      </div>
      <strong className="shrink-0 text-sm font-semibold text-slate-950">{value}</strong>
    </div>
  )
}

export default App
