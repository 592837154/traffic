export type TimeRange = 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'custom'

export interface QueryParams {
  siteId: string
  range: TimeRange
  startTime?: string
  endTime?: string
}

export interface ApiResponse<T> {
  code: 0
  message: 'ok'
  data: T
  requestId: string
}

export interface MetricItem {
  key: string
  label: string
  value: number
  unit: string
  change: number
  trend: 'up' | 'down'
}

export interface SummaryData {
  updatedAt: string
  metrics: MetricItem[]
}

export interface TrendPoint {
  time: string
  pv: number
  uv: number
  online: number
}

export interface SourceItem {
  name: string
  visits: number
  percent: number
  change: number
}

export interface DeviceItem {
  name: string
  value: number
}

export interface RegionItem {
  province: string
  visits: number
  percent: number
}

export interface PageItem {
  path: string
  title: string
  pv: number
  uv: number
  avgDuration: string
  bounceRate: number
}

export interface VisitorEvent {
  id: string
  time: string
  city: string
  source: string
  device: string
  page: string
  action: string
}

export type AlertLevel = 'info' | 'warning' | 'critical'

export interface AlertItem {
  id: string
  level: AlertLevel
  title: string
  description: string
  time: string
  status: 'open' | 'acknowledged'
}

export interface DashboardData {
  summary: SummaryData
  trend: TrendPoint[]
  sources: SourceItem[]
  devices: DeviceItem[]
  regions: RegionItem[]
  pages: PageItem[]
  visitors: VisitorEvent[]
  alerts: AlertItem[]
}
