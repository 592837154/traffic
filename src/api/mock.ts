import dayjs from 'dayjs'
import type {
  AlertItem,
  DeviceItem,
  PageItem,
  QueryParams,
  RegionItem,
  SourceItem,
  SummaryData,
  TrendPoint,
  VisitorEvent,
} from '../types'

const rangeFactor: Record<QueryParams['range'], number> = {
  today: 1,
  yesterday: 0.82,
  last_7_days: 6.8,
  last_30_days: 27.4,
  custom: 3.2,
}

const wait = (ms = 240) => new Promise((resolve) => window.setTimeout(resolve, ms))

const jitter = (seed: number, amplitude: number) =>
  Math.round(Math.sin(seed * 1.73 + Date.now() / 90000) * amplitude)

const scale = (value: number, params: QueryParams) =>
  Math.max(0, Math.round(value * rangeFactor[params.range] + jitter(value, value * 0.04)))

export async function getMockSummary(params: QueryParams): Promise<SummaryData> {
  await wait()
  return {
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    metrics: [
      { key: 'pv', label: '浏览量 PV', value: scale(128420, params), unit: '', change: 12.6, trend: 'up' },
      { key: 'uv', label: '访客 UV', value: scale(28470, params), unit: '', change: 8.3, trend: 'up' },
      { key: 'online', label: '在线访客', value: scale(846, { ...params, range: 'today' }), unit: '', change: 4.8, trend: 'up' },
      { key: 'bounce', label: '跳出率', value: 36.8, unit: '%', change: -3.1, trend: 'down' },
      { key: 'duration', label: '平均访问时长', value: 214, unit: '秒', change: 6.4, trend: 'up' },
      { key: 'conversion', label: '转化数', value: scale(936, params), unit: '', change: 15.9, trend: 'up' },
    ],
  }
}

export async function getMockTrend(params: QueryParams): Promise<TrendPoint[]> {
  await wait()
  const count = params.range === 'today' || params.range === 'yesterday' ? 24 : params.range === 'last_7_days' ? 7 : 30
  return Array.from({ length: count }, (_, index) => {
    const wave = 1 + Math.sin(index / 2.4) * 0.24 + Math.cos(index / 3.7) * 0.14
    const base = params.range === 'today' || params.range === 'yesterday' ? 3200 : 18600
    const pv = Math.round(base * wave + index * 76)
    return {
      time:
        params.range === 'today' || params.range === 'yesterday'
          ? `${String(index).padStart(2, '0')}:00`
          : dayjs().subtract(count - index - 1, 'day').format('MM-DD'),
      pv,
      uv: Math.round(pv * 0.34),
      online: Math.round(520 + Math.sin(index / 2) * 130 + index * 4),
    }
  })
}

export async function getMockSources(params: QueryParams): Promise<SourceItem[]> {
  await wait()
  return [
    { name: '自然搜索', visits: scale(46200, params), percent: 36, change: 9.8 },
    { name: '直接访问', visits: scale(31800, params), percent: 25, change: 3.4 },
    { name: '广告投放', visits: scale(24400, params), percent: 19, change: 18.2 },
    { name: '社交媒体', visits: scale(15100, params), percent: 12, change: -2.7 },
    { name: '外部链接', visits: scale(9700, params), percent: 8, change: 5.1 },
  ]
}

export async function getMockDevices(): Promise<DeviceItem[]> {
  await wait()
  return [
    { name: '移动端', value: 58 },
    { name: '桌面端', value: 34 },
    { name: '平板', value: 8 },
  ]
}

export async function getMockRegions(params: QueryParams): Promise<RegionItem[]> {
  await wait()
  const items = [
    ['广东', 22800, 19],
    ['上海', 17300, 15],
    ['北京', 15620, 13],
    ['浙江', 14240, 12],
    ['江苏', 12880, 10],
    ['四川', 9200, 8],
  ] as const
  return items.map(([province, visits, percent]) => ({
    province,
    visits: scale(visits, params),
    percent,
  }))
}

export async function getMockPages(params: QueryParams): Promise<PageItem[]> {
  await wait()
  return [
    { path: '/', title: '首页', pv: scale(38420, params), uv: scale(12960, params), avgDuration: '03:24', bounceRate: 28.6 },
    { path: '/pricing', title: '价格方案', pv: scale(23140, params), uv: scale(8120, params), avgDuration: '04:18', bounceRate: 22.4 },
    { path: '/docs', title: '开发文档', pv: scale(18630, params), uv: scale(6940, params), avgDuration: '05:02', bounceRate: 31.7 },
    { path: '/campaign/summer', title: '夏季活动', pv: scale(14280, params), uv: scale(5580, params), avgDuration: '02:47', bounceRate: 37.9 },
    { path: '/checkout', title: '结算页', pv: scale(6840, params), uv: scale(2960, params), avgDuration: '01:58', bounceRate: 18.3 },
  ]
}

export async function getMockVisitors(): Promise<VisitorEvent[]> {
  await wait(180)
  const now = dayjs()
  const rows = [
    ['上海', '自然搜索', 'iPhone', '/pricing', '提交试用申请'],
    ['深圳', '广告投放', 'Chrome / Windows', '/campaign/summer', '点击购买按钮'],
    ['北京', '直接访问', 'Edge / Windows', '/docs', '查看 API 示例'],
    ['杭州', '社交媒体', 'Android', '/', '进入首页'],
    ['成都', '外部链接', 'Safari / macOS', '/checkout', '完成支付'],
    ['广州', '自然搜索', 'Chrome / Android', '/docs', '下载 SDK'],
  ] as const
  return rows.map(([city, source, device, page, action], index) => ({
    id: `visitor-${index}`,
    time: now.subtract(index * 48 + 12, 'second').format('HH:mm:ss'),
    city,
    source,
    device,
    page,
    action,
  }))
}

export async function getMockAlerts(): Promise<AlertItem[]> {
  await wait(180)
  return [
    {
      id: 'alert-1',
      level: 'critical',
      title: '结算页错误率升高',
      description: '近 10 分钟 /checkout 接口失败率超过 3%',
      time: dayjs().subtract(6, 'minute').format('HH:mm'),
      status: 'open',
    },
    {
      id: 'alert-2',
      level: 'warning',
      title: '广告渠道访问突增',
      description: '广告投放来源 PV 较昨日同期增长 42%',
      time: dayjs().subtract(18, 'minute').format('HH:mm'),
      status: 'acknowledged',
    },
    {
      id: 'alert-3',
      level: 'info',
      title: '自动报表已生成',
      description: '今日 09:00 流量日报已完成归档',
      time: dayjs().subtract(1, 'hour').format('HH:mm'),
      status: 'acknowledged',
    },
  ]
}
