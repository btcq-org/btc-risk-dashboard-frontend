import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { TableSkeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'
import { dataTableClassNames, numCell } from '../common/tableStyles'
import { CopyButton } from '../common/CopyButton'
import { ListPageHeader } from './LatestUTXOs'

export const LatestBlocks = () => {
  const { t } = useTranslation()
  const latestBlocks = useDashboardStore((s) => s.latestBlocks)
  const lastUpdated = useDashboardStore((s) => s.lastUpdated)
  const fetchLatestBlocks = useDashboardStore((s) => s.fetchLatestBlocks)
  const st = useResourceState('blocks')

  const formatTimestamp = (timestamp: number) => {
    try {
      return new Date(timestamp / 1_000_000).toLocaleString()
    } catch {
      return 'N/A'
    }
  }

  const formatHash = (hash: string) => {
    if (!hash) return 'N/A'
    return `${hash.slice(0, 16)}...${hash.slice(-8)}`
  }

  return (
    <>
      <ListPageHeader
        title={t('latest.latestBlocks')}
        subtitle={t('latest.blocksSubtitle')}
        lastUpdated={lastUpdated}
        onRefresh={fetchLatestBlocks}
        loading={st.initial || st.refreshing}
      />

      <Panel
        reveal={false}
        title={st.initial ? t('common.loading') : t('latest.showing', { count: latestBlocks.length })}
        refreshing={st.refreshing} failed={st.failed} onRetry={fetchLatestBlocks}>
        {st.initial ? (
          <TableSkeleton bare rows={10} columns={4} />
        ) : (
          <div className="overflow-x-auto">
            <Table aria-label="Latest blocks table" removeWrapper classNames={dataTableClassNames}>
              <TableHeader>
                <TableColumn>Height</TableColumn>
                <TableColumn>Hash</TableColumn>
                <TableColumn>Timestamp</TableColumn>
                <TableColumn>Scanned At</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No blocks found">
                {latestBlocks.map((block, index) => (
                  <TableRow key={`${block.block_height}-${index}`}>
                    <TableCell>
                      <a
                        href={`https://mempool.space/block/${block.block_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-data text-sm"
                      >
                        {block.block_height.toLocaleString()}
                      </a>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <a
                          href={`https://mempool.space/block/${block.block_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-data text-sm"
                          title={block.block_hash}
                        >
                          {formatHash(block.block_hash)}
                        </a>
                        <CopyButton text={block.block_hash} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={numCell}>{formatTimestamp(block.block_timestamp)}</span>
                    </TableCell>
                    <TableCell>
                      <span className={numCell}>{new Date(block.scanned_at).toLocaleString()}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
    </>
  )
}
