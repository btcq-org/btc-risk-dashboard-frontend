import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { Skeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'
import { CopyButton } from '../common/CopyButton'

const ago = (timestampNs: number) => {
  const mins = Math.max(0, Math.round((Date.now() - timestampNs / 1_000_000) / 60_000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const h = Math.round(mins / 60)
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`
}

const shortHash = (hash: string) => (hash ? `${hash.slice(0, 5)}…${hash.slice(-6)}` : 'N/A')

export const BlockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7z" />
    <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
  </svg>
)

/** A skeleton list row: icon tile, two lines, a value on the right. */
export const RowSkeleton = () => (
  <li className="flex items-center gap-3.5 border-b border-rule px-5 py-3 last:border-b-0">
    <Skeleton className="h-11 w-11 rounded-lg" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-3.5 w-28" />
      <Skeleton className="h-3 w-16" />
    </div>
    <Skeleton className="h-3.5 w-24" />
  </li>
)

export const LatestBlocksPreview = () => {
  const { t } = useTranslation()
  const latestBlocks = useDashboardStore((s) => s.latestBlocks)
  const fetchLatestBlocks = useDashboardStore((s) => s.fetchLatestBlocks)
  const { initial, refreshing, failed } = useResourceState('blocks')
  const blocks = latestBlocks.slice(0, 6)

  return (
    <Panel
      title={t('latest.latestBlocks')}
      revealIndex={0}
      refreshing={refreshing}
      failed={failed}
      onRetry={fetchLatestBlocks}
      className="h-full"
      footer={<Link to="/blocks" className="panel-cta">{t('latest.viewAllBlocks')} →</Link>}
    >
      <ul className="m-0 list-none p-0">
        {initial
          ? Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
          : blocks.length === 0
            ? <li className="px-5 py-10 text-center text-sm text-fg-muted">No blocks found</li>
            : blocks.map((block) => (
              <li key={block.block_height} className="flex items-center gap-3.5 border-b border-rule px-5 py-3 transition-colors duration-150 last:border-b-0 hover:bg-[#FBFBFC]">
                <span className="row-icon"><BlockIcon /></span>
                <div className="min-w-0 flex-1">
                  <a
                    href={`https://mempool.space/block/${block.block_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-data text-sm"
                  >
                    {block.block_height}
                  </a>
                  <p className="m-0 mt-0.5 text-xs text-fg-muted" title={new Date(block.block_timestamp / 1_000_000).toLocaleString()}>
                    {ago(block.block_timestamp)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="mono text-[13px] text-fg-muted" title={block.block_hash}>{shortHash(block.block_hash)}</span>
                  <CopyButton text={block.block_hash} />
                </div>
              </li>
            ))}
      </ul>
    </Panel>
  )
}
