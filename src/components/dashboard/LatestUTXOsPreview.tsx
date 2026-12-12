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
const short = (s: string | null | undefined, head = 12, tail = 8) =>
  !s ? '' : s.length <= head + tail + 1 ? s : `${s.slice(0, head)}…${s.slice(-tail)}`

export const LatestUTXOsPreview = () => {
  const { t } = useTranslation()
  const latestUtxos = useDashboardStore((s) => s.latestUtxos)
  const fetchLatestUtxos = useDashboardStore((s) => s.fetchLatestUtxos)
  const { initial, refreshing, failed } = useResourceState('utxos')

  const rows = latestUtxos.slice(0, 6).map((utxo) => ({
    ...utxo,
    riskLevel: calculateUTXORiskLevel(utxo.script_pub_type, false),
  }))

  return (
    <Panel
      title={t('latest.latestUtxos')}
      refreshing={refreshing}
      failed={failed}
      onRetry={fetchLatestUtxos}
      footer={<Link to="/utxos" className="panel-cta">{t('latest.viewAllUtxos')} →</Link>}
    >
      {initial ? (
        <div className="px-4 sm:px-6"><TableSkeleton bare rows={6} columns={6} /></div>
      ) : (
        <div className="overflow-x-auto">
          <Table aria-label="Latest UTXOs preview table" removeWrapper classNames={dataTableClassNames}>
            <TableHeader>
              <TableColumn>TxID</TableColumn>
              <TableColumn>{t('tables.address')}</TableColumn>
              <TableColumn className="text-right">Value (BTC)</TableColumn>
              <TableColumn>{t('tables.type')}</TableColumn>
              <TableColumn>{t('tables.risk')}</TableColumn>
              <TableColumn className="text-right">Block</TableColumn>
            </TableHeader>
            <TableBody emptyContent="No UTXOs found">
              {rows.map((utxo, index) => (
                <TableRow key={`${utxo.txid}-${utxo.vout}-${index}`}>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <a href={`https://mempool.space/tx/${utxo.txid}`} target="_blank" rel="noopener noreferrer" className="link-data text-sm" title={utxo.txid}>
                        {short(utxo.txid)}
                      </a>
                      <CopyButton text={utxo.txid} />
                    </div>
                  </TableCell>
                  <TableCell>
                    {utxo.address ? (
                      <div className="flex items-center gap-1">
                        <a href={`https://mempool.space/address/${utxo.address}`} target="_blank" rel="noopener noreferrer" className="link-data text-sm" title={utxo.address}>
                          {short(utxo.address)}
                        </a>
                        <CopyButton text={utxo.address} />
                      </div>
                    ) : (
                      <span className="text-sm text-fg-faint">No address</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right"><span className={numCell}>{formatValue(utxo.value_sat)}</span></TableCell>
                  <TableCell><span className="mono text-[13px] text-fg-muted">{utxo.script_pub_type}</span></TableCell>
                  <TableCell>
                    <Chip variant="flat" size="sm" classNames={chipClassNames(riskTone(utxo.riskLevel))}>{utxo.riskLevel}</Chip>
                  </TableCell>
                  <TableCell className="text-right">
                    <a href={`https://mempool.space/block/${utxo.created_block}`} target="_blank" rel="noopener noreferrer" className="link-data text-sm">
                      {utxo.created_block}
                    </a>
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
