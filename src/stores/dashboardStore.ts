import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { DashboardMetrics, UTXO, Block, Address, SupplyStats } from '../types/dashboard'
import { api } from '../services/api'

/** Each dashboard data source loads, refreshes and fails on its own. */
export type ResourceKey = 'metrics' | 'supply' | 'price' | 'utxos' | 'blocks' | 'addresses'

export interface ResourceStatus {
  /** A request for this resource is in flight. */
  loading: boolean
  /** Data has arrived at least once. */
  loaded: boolean
  /** The most recent request failed. */
  error: boolean
}

const initialStatus = (): ResourceStatus => ({ loading: false, loaded: false, error: false })

interface DashboardState {
  metrics: DashboardMetrics
  supplyStats: SupplyStats
  bitcoinPrice: number
  latestUtxos: UTXO[]
  latestBlocks: Block[]
  latestAddresses: Address[]
  status: Record<ResourceKey, ResourceStatus>
  lastUpdated: string
  fetchMetrics: () => Promise<void>
  fetchSupplyStats: () => Promise<void>
  fetchBitcoinPrice: () => Promise<void>
  fetchLatestUtxos: () => Promise<void>
  fetchLatestBlocks: () => Promise<void>
  fetchLatestAddresses: () => Promise<void>
  refreshData: () => Promise<void>
}

export const useDashboardStore = create<DashboardState>((set, get) => {
  const setStatus = (key: ResourceKey, patch: Partial<ResourceStatus>) =>
    set((state) => ({ status: { ...state.status, [key]: { ...state.status[key], ...patch } } }))

  // Runs one resource's request and tracks its status. Requests for the same
  // resource don't overlap: a refresh that lands while one is in flight is skipped.
  const load = async <T,>(
    key: ResourceKey,
    request: () => Promise<T>,
    apply: (data: T) => Partial<DashboardState>,
    stampUpdated = true
  ) => {
    if (get().status[key].loading) return
    setStatus(key, { loading: true })
    try {
      const data = await request()
      set({
        ...apply(data),
        ...(stampUpdated ? { lastUpdated: new Date().toLocaleTimeString() } : {}),
      })
      setStatus(key, { loading: false, loaded: true, error: false })
    } catch (error) {
      console.error(`Failed to fetch ${key}:`, error)
      setStatus(key, { loading: false, error: true })
    }
  }

  return {
    metrics: {
      addressesIndexed: 0,
      addressesAtRisk: 0,
      currentBitcoinHeight: 0,
      trackedExposed: 0,
      trackedRevealed: 0,
      scannedBlocks: 0,
      latestBlock: {
        height: 0,
        hash: '',
        ScannedAt: '',
        exposedCount: 0,
        revealedCount: 0
      },
      exposedAddressCount: 0,
      notExposedAddressCount: 0,
      reusedAddressCount: 0,
      exposedBalanceSat: 0,
      safeBalanceSat: 0,
      scriptTypeExposureStats: []
    },
    supplyStats: {
      total_supply_sat: 0,
      script_type_balances: {}
    },
    bitcoinPrice: 0,
    latestUtxos: [],
    latestBlocks: [],
    latestAddresses: [],
    status: {
      metrics: initialStatus(),
      supply: initialStatus(),
      price: initialStatus(),
      utxos: initialStatus(),
      blocks: initialStatus(),
      addresses: initialStatus(),
    },
    lastUpdated: '',

    fetchMetrics: () => load('metrics', api.fetchMetrics, (metrics) => ({ metrics })),

    fetchSupplyStats: () => load('supply', api.fetchSupplyStats, (supplyStats) => ({ supplyStats })),

    fetchBitcoinPrice: () =>
      load('price', api.fetchBitcoinPrice, (bitcoinPrice) => ({ bitcoinPrice }), false),

    fetchLatestUtxos: () =>
      load('utxos', api.fetchLatestUtxos, (response) => ({ latestUtxos: response.results })),

    fetchLatestBlocks: () =>
      load('blocks', api.fetchLatestBlocks, (response) => ({ latestBlocks: response.results })),

    fetchLatestAddresses: () =>
      load('addresses', api.fetchLatestAddresses, (response) => ({ latestAddresses: response.results })),

    // Every source refreshes independently, so one slow or failing endpoint
    // doesn't hold back (or blank out) the others.
    refreshData: async () => {
      const s = get()
      await Promise.allSettled([
        s.fetchMetrics(),
        s.fetchSupplyStats(),
        s.fetchBitcoinPrice(),
        s.fetchLatestUtxos(),
        s.fetchLatestBlocks(),
        s.fetchLatestAddresses(),
      ])
    }
  }
})

/**
 * View state for one or more resources, for a section's loading UI:
 * - `initial`: nothing to show yet (skeleton)
 * - `refreshing`: showing data while newer data loads (progress rule)
 * - `failed`: the first load failed (error + retry)
 */
export const useResourceState = (...keys: ResourceKey[]) =>
  useDashboardStore(
    useShallow((state) => {
      let loaded = true
      let loading = false
      let error = false
      for (const key of keys) {
        const st = state.status[key]
        loaded &&= st.loaded
        loading ||= st.loading
        error ||= st.error
      }
      return {
        initial: !loaded && (loading || !error),
        refreshing: loaded && loading,
        failed: !loaded && error && !loading,
      }
    })
  )
