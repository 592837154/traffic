import { create } from 'zustand'
import type { TimeRange } from '../types'

interface DashboardStore {
  siteId: string
  range: TimeRange
  autoRefresh: boolean
  refreshToken: number
  setSiteId: (siteId: string) => void
  setRange: (range: TimeRange) => void
  setAutoRefresh: (autoRefresh: boolean) => void
  refreshNow: () => void
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  siteId: 'main-site',
  range: 'today',
  autoRefresh: true,
  refreshToken: 0,
  setSiteId: (siteId) => set({ siteId }),
  setRange: (range) => set({ range }),
  setAutoRefresh: (autoRefresh) => set({ autoRefresh }),
  refreshNow: () => set((state) => ({ refreshToken: state.refreshToken + 1 })),
}))
