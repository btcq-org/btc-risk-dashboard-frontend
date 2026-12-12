import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { CardSkeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'

export const LatestBlockInfo = () => {
  const metrics = useDashboardStore((s) => s.metrics)
  const fetchMetrics = useDashboardStore((s) => s.fetchMetrics)
  const st = useResourceState('metrics')

  if (st.initial) {
    return (
      <div className="mt-8">
        <CardSkeleton />
      </div>
    )
  }

  const formatTime = (timestamp: string) => {
    if (!timestamp) return 'N/A'
    try {
      const date = new Date(timestamp)
      return date.toLocaleString()
    } catch {
      return timestamp
    }
  }

  const formatHash = (hash: string) => {
    if (!hash) return 'N/A'
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`
  }

  return (
    <div className="mt-8">
      <Panel
        title="Latest Block Information"
        refreshing={st.refreshing}
        failed={st.failed}
        onRetry={fetchMetrics}
        bodyClassName="p-4 sm:p-6"
      >
        <dl className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <dt className="label-caps">Block Height</dt>
              <dd className="mt-1 font-tech tnum text-2xl text-fg">{(metrics.latestBlock?.height || 0).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="label-caps">Block Hash</dt>
              <dd className="mt-1 break-all font-tech text-sm text-fg">{formatHash(metrics.latestBlock?.hash || '')}</dd>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <dt className="label-caps">Scanned At</dt>
              <dd className="mt-1 font-tech tnum text-sm text-fg">{formatTime(metrics.latestBlock?.ScannedAt || '')}</dd>
            </div>
            <div className="flex gap-8">
              <div>
                <dt className="label-caps">Exposed Count</dt>
                <dd className="mt-1 font-tech tnum text-lg text-accent">{metrics.latestBlock?.exposedCount || 0}</dd>
              </div>
              <div>
                <dt className="label-caps">Revealed Count</dt>
                <dd className="mt-1 font-tech tnum text-lg text-success">{metrics.latestBlock?.revealedCount || 0}</dd>
              </div>
            </div>
          </div>
        </dl>
      </Panel>
    </div>
  )
}
