import { Link } from 'react-router-dom'
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { TableSkeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'
import { CopyButton } from '../common/CopyButton'
import { dataTableClassNames, numCell } from '../common/tableStyles'

const formatTimestamp = (timestamp: number) => {
  try {
    return new Date(timestamp / 1_000_000).toLocaleString()
  } catch {
    return 'N/A'
  }
}

const formatHash = (hash: string) => {
  if (!hash) return 'N/A'
  return `${hash.slice(0, 5)}...${hash.slice(-5)}`
}

export const LatestBlocksPreview = () => {
  const { t } = useTranslation()
  const latestBlocks = useDashboardStore((s) => s.latestBlocks)
  const fetchLatestBlocks = useDashboardStore((s) => s.fetchLatestBlocks)
  const { initial, refreshing, failed } = useResourceState('blocks')

  // Limit to 5 rows
  const blocks = latestBlocks.slice(0, 5)

  return (
    <Panel
      eyebrow={t('latest.eyebrow')}
      title={t('latest.latestBlocks')}
      revealIndex={1}
      refreshing={refreshing}
      failed={failed}
      onRetry={fetchLatestBlocks}
      className="h-full"
      footer={
        <Link to="/blocks" className="panel-cta">
          {t('latest.viewAll').replace(/\s*→\s*$/, '')} <span className="arrow" aria-hidden>→</span>
        </Link>
      }
    >
      {initial ? (
        <TableSkeleton bare rows={5} columns={3} />
      ) : (
        <div className="overflow-x-auto px-4 sm:px-6">
          <Table aria-label="Latest blocks preview table" removeWrapper classNames={dataTableClassNames}>
            <TableHeader>
              <TableColumn>Height</TableColumn>
              <TableColumn>Hash</TableColumn>
              <TableColumn>Timestamp</TableColumn>
            </TableHeader>
            <TableBody emptyContent="No blocks found">
              {blocks.map((block, index) => (
                <TableRow key={`${block.block_height}-${index}`}>
                  <TableCell>
                    <a
                      href={`https://mempool.space/block/${block.block_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-data tnum text-sm font-medium"
                    >
                      {block.block_height.toLocaleString()}
                    </a>
                  </TableCell>
                  <TableCell>
                    <div className="flex min-w-0 items-center gap-1">
                      <a
                        href={`https://mempool.space/block/${block.block_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-data max-w-[200px] truncate text-sm"
                        title={block.block_hash}
                      >
                        {formatHash(block.block_hash)}
                      </a>
                      <CopyButton text={block.block_hash} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`${numCell} !text-fg-muted`}>{formatTimestamp(block.block_timestamp)}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Panel>
  )
}
