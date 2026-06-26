import type {
  AlertItem,
  ApiResponse,
  DashboardData,
  DeviceItem,
  PageItem,
  QueryParams,
  RegionItem,
  SourceItem,
  SummaryData,
  TrendPoint,
  VisitorEvent,
} from '../types'
import {
  getMockAlerts,
  getMockDevices,
  getMockPages,
  getMockRegions,
  getMockSources,
  getMockSummary,
  getMockTrend,
  getMockVisitors,
} from './mock'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined

async function request<T>(path: string, params: QueryParams): Promise<T> {
  const query = new URLSearchParams()
  query.set('siteId', params.siteId)
  query.set('range', params.range)
  if (params.startTime) query.set('startTime', params.startTime)
  if (params.endTime) query.set('endTime', params.endTime)

  const response = await fetch(`${API_BASE_URL}${path}?${query.toString()}`)
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }

  const body = (await response.json()) as ApiResponse<T>
  if (body.code !== 0) {
    throw new Error(body.message || 'Request failed')
  }

  return body.data
}

const shouldUseMock = !API_BASE_URL

export const dashboardApi = {
  getSummary: (params: QueryParams): Promise<SummaryData> =>
    shouldUseMock ? getMockSummary(params) : request('/api/dashboard/summary', params),
  getTrend: (params: QueryParams): Promise<TrendPoint[]> =>
    shouldUseMock ? getMockTrend(params) : request('/api/dashboard/trend', params),
  getSources: (params: QueryParams): Promise<SourceItem[]> =>
    shouldUseMock ? getMockSources(params) : request('/api/dashboard/sources', params),
  getDevices: (params: QueryParams): Promise<DeviceItem[]> =>
    shouldUseMock ? getMockDevices() : request('/api/dashboard/devices', params),
  getRegions: (params: QueryParams): Promise<RegionItem[]> =>
    shouldUseMock ? getMockRegions(params) : request('/api/dashboard/regions', params),
  getPages: (params: QueryParams): Promise<PageItem[]> =>
    shouldUseMock ? getMockPages(params) : request('/api/dashboard/pages', params),
  getVisitors: (params: QueryParams): Promise<VisitorEvent[]> =>
    shouldUseMock ? getMockVisitors() : request('/api/realtime/visitors', params),
  getAlerts: (params: QueryParams): Promise<AlertItem[]> =>
    shouldUseMock ? getMockAlerts() : request('/api/alerts', params),
}

export async function getDashboardData(params: QueryParams): Promise<DashboardData> {
  const [summary, trend, sources, devices, regions, pages, visitors, alerts] = await Promise.all([
    dashboardApi.getSummary(params),
    dashboardApi.getTrend(params),
    dashboardApi.getSources(params),
    dashboardApi.getDevices(params),
    dashboardApi.getRegions(params),
    dashboardApi.getPages(params),
    dashboardApi.getVisitors(params),
    dashboardApi.getAlerts(params),
  ])

  return { summary, trend, sources, devices, regions, pages, visitors, alerts }
}
