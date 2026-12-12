import type { ReactNode } from 'react'
import { Chip, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { TableSkeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'
import { chipClassNames, dataTableClassNames, numCell, riskTone } from '../common/tableStyles'
import { calculateUTXORiskLevel } from '../../utils/riskLevel'
import { CopyButton } from '../common/CopyButton'

interface ListPageHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  lastUpdated: string
  onRefresh: () => void
  loading: boolean
}

/** Explorer page header for the full list pages: title, subtitle, last update, refresh. */
export const ListPageHeader = ({ title, subtitle, lastUpdated, onRefresh, loading }: ListPageHeaderProps) => {
  const { t } = useTranslation()
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-edge pb-4">
      <div className="min-w-0">
        <h1 className="rise rise-0 text-4xl font-semibold tracking-tight text-fg md:text-5xl">{title}</h1>
        {subtitle && <p className="rise rise-1 mt-3 max-w-[680px] text-lg text-fg-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-[13px] text-fg-muted">
          {t('header.lastUpdated')}{' '}
          <span className="mono text-fg">{lastUpdated || t('header.never')}</span>
        </p>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onRefresh}
          disabled={loading}
          title={t('latest.refresh')}
          aria-label={t('latest.refresh')}
        >
          <svg
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>{t('common.refresh')}</span>
        </button>
      </div>
    </header>
  )
}

export const LatestUTXOs = () => {
  const { t } = useTranslation()
  const latestUtxos = useDashboardStore((s) => s.latestUtxos)
  const lastUpdated = useDashboardStore((s) => s.lastUpdated)
  const fetchLatestUtxos = useDashboardStore((s) => s.fetchLatestUtxos)
  const st = useResourceState('utxos')

  const formatValue = (valueSat: number) => {
    return (valueSat / 100_000_000).toFixed(8)
  }

  const formatAddress = (address: string, maxLength: number = 20) => {
    if (!address) return ''
    if (address.length <= maxLength) return address
    return `${address.slice(0, maxLength - 3)}...`
  }

  // Calculate risk levels for all UTXOs
  const utxosWithRisk = latestUtxos.map(utxo => {
    const riskLevel = calculateUTXORiskLevel(utxo.script_pub_type, false)
    return { ...utxo, riskLevel }
  })

  return (
    <>
      <ListPageHeader
        title={t('latest.latestUtxos')}
        subtitle={t('latest.utxosSubtitle')}
        lastUpdated={lastUpdated}
        onRefresh={fetchLatestUtxos}
        loading={st.initial || st.refreshing}
      />

      <Panel
        reveal={false}
        title={st.initial ? t('common.loading') : t('latest.showing', { count: utxosWithRisk.length })}
        refreshing={st.refreshing} failed={st.failed} onRetry={fetchLatestUtxos}>
        {st.initial ? (
          <TableSkeleton bare rows={10} columns={7} />
        ) : (
          <div className="overflow-x-auto">
            <Table aria-label="Latest UTXOs table" removeWrapper classNames={dataTableClassNames}>
              <TableHeader>
                <TableColumn>TXID</TableColumn>
                <TableColumn>VOUT</TableColumn>
                <TableColumn>Address</TableColumn>
                <TableColumn>Value (BTC)</TableColumn>
                <TableColumn>Type</TableColumn>
                <TableColumn>Risk</TableColumn>
                <TableColumn>Block</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No UTXOs found">
                {utxosWithRisk.map((utxo, index) => (
                  <TableRow key={`${utxo.txid}-${utxo.vout}-${index}`}>
                    <TableCell>
                      <div className="flex min-w-0 items-center gap-1">
                        <a
                          href={`https://mempool.space/tx/${utxo.txid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-data max-w-[180px] truncate text-sm"
                          title={utxo.txid}
                        >
                          {formatAddress(utxo.txid, 20)}
                        </a>
                        <CopyButton text={utxo.txid} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={numCell}>{utxo.vout}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-0 items-center gap-1">
                        <a
                          href={`https://mempool.space/address/${utxo.address}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-data max-w-[200px] truncate text-sm"
                          title={utxo.address}
                        >
                          {formatAddress(utxo.address, 20)}
                        </a>
                        <CopyButton text={utxo.address} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={numCell}>{formatValue(utxo.value_sat)}</span>
                    </TableCell>
                    <TableCell>
                      <Chip variant="flat" size="sm" classNames={chipClassNames('neutral')}>
                        {utxo.script_pub_type}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <Chip variant="flat" size="sm" classNames={chipClassNames(riskTone(utxo.riskLevel))}>
                        {utxo.riskLevel}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <span className={numCell}>{utxo.created_block.toLocaleString()}</span>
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
