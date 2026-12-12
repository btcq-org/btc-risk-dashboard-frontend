import { Link } from 'react-router-dom'
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Chip } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { TableSkeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'
import { calculateUTXORiskLevel } from '../../utils/riskLevel'
import { CopyButton } from '../common/CopyButton'
import { dataTableClassNames, chipClassNames, riskTone, numCell } from '../common/tableStyles'

const formatValue = (valueSat: number) => (valueSat / 100_000_000).toFixed(8)

const formatAddress = (address: string, maxLength: number = 20) => {
  if (!address) return ''
  if (address.length <= maxLength) return address
  return `${address.slice(0, maxLength - 3)}...`
}

export const LatestUTXOsPreview = () => {
  const { t } = useTranslation()
  const latestUtxos = useDashboardStore((s) => s.latestUtxos)
  const fetchLatestUtxos = useDashboardStore((s) => s.fetchLatestUtxos)
  const { initial, refreshing, failed } = useResourceState('utxos')

  // Calculate risk levels and limit to 5 rows
  const utxosWithRisk = latestUtxos.slice(0, 5).map((utxo) => ({
    ...utxo,
    riskLevel: calculateUTXORiskLevel(utxo.script_pub_type, false),
  }))

  return (
    <Panel
      eyebrow={t('latest.eyebrow')}
      title={t('latest.latestUtxos')}
      revealIndex={0}
      refreshing={refreshing}
      failed={failed}
      onRetry={fetchLatestUtxos}
      className="h-full"
      footer={
        <Link to="/utxos" className="panel-cta">
          {t('latest.viewAll').replace(/\s*→\s*$/, '')} <span className="arrow" aria-hidden>→</span>
        </Link>
      }
    >
      {initial ? (
        <TableSkeleton bare rows={5} columns={5} />
      ) : (
        <div className="overflow-x-auto px-4 sm:px-6">
          <Table aria-label="Latest UTXOs preview table" removeWrapper classNames={dataTableClassNames}>
            <TableHeader>
              <TableColumn>TXID</TableColumn>
              <TableColumn>{t('tables.address')}</TableColumn>
              <TableColumn>Value (BTC)</TableColumn>
              <TableColumn>{t('tables.risk')}</TableColumn>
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
  )
}
