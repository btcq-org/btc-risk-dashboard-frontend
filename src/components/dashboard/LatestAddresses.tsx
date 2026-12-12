import { Chip, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { TableSkeleton } from '../common/LoadingSkeleton'
import { Panel } from '../common/Panel'
import { chipClassNames, dataTableClassNames, numCell, riskTone, subCell } from '../common/tableStyles'
import { calculateUTXORiskLevel } from '../../utils/riskLevel'
import { CopyButton } from '../common/CopyButton'
import { ListPageHeader } from './LatestUTXOs'

export const LatestAddresses = () => {
  const { t } = useTranslation()
  const latestAddresses = useDashboardStore((s) => s.latestAddresses)
  const lastUpdated = useDashboardStore((s) => s.lastUpdated)
  const fetchLatestAddresses = useDashboardStore((s) => s.fetchLatestAddresses)
  const st = useResourceState('addresses')

  const formatValue = (valueSat: number) => {
    return (valueSat / 100_000_000).toFixed(8)
  }

  const formatTimestamp = (timestamp: string | number | undefined) => {
    try {
      if (!timestamp || timestamp === '0' || timestamp === 0 || timestamp === '') {
        return 'N/A'
      }
      // Handle string timestamps (nanoseconds)
      const timestampStr = typeof timestamp === 'string' ? timestamp : String(timestamp)
      if (!timestampStr || timestampStr.trim() === '') {
        return 'N/A'
      }
      const timestampNum = BigInt(timestampStr)
      // Convert nanoseconds to milliseconds
      const milliseconds = Number(timestampNum / BigInt(1_000_000))
      return new Date(milliseconds).toLocaleString()
    } catch {
      return 'N/A'
    }
  }

  const formatAddress = (address: string, maxLength: number = 20) => {
    if (!address) return ''
    if (address.length <= maxLength) return address
    return `${address.slice(0, maxLength - 3)}...`
  }

  // Calculate risk levels for all addresses
  const addressesWithRisk = latestAddresses.map(address => {
    const riskLevel = calculateUTXORiskLevel(address.script_pub_type || 'unknown', address.reused || false)
    return { ...address, riskLevel }
  })

  return (
    <>
      <ListPageHeader
        title={t('latest.latestAddresses')}
        subtitle={t('latest.addressesSubtitle')}
        lastUpdated={lastUpdated}
        onRefresh={fetchLatestAddresses}
        loading={st.initial || st.refreshing}
      />

      <Panel
        reveal={false}
        title={st.initial ? t('common.loading') : t('latest.showing', { count: addressesWithRisk.length })}
        refreshing={st.refreshing} failed={st.failed} onRetry={fetchLatestAddresses}>
        {st.initial ? (
          <TableSkeleton bare rows={10} columns={6} />
        ) : (
          <div className="overflow-x-auto">
            <Table aria-label="Latest addresses table" removeWrapper classNames={dataTableClassNames}>
              <TableHeader>
                <TableColumn>{t('tables.address')}</TableColumn>
                <TableColumn>{t('tables.balanceBtc')}</TableColumn>
                <TableColumn>{t('tables.type')}</TableColumn>
                <TableColumn>{t('tables.reused')}</TableColumn>
                <TableColumn>{t('tables.risk')}</TableColumn>
                <TableColumn>{t('tables.createdBlock')}</TableColumn>
              </TableHeader>
              <TableBody emptyContent={t('tables.noAddressesFound')}>
                {addressesWithRisk.map((address, index) => (
                  <TableRow key={`${address.address}-${index}`}>
                    <TableCell>
                      <div className="flex min-w-0 items-center gap-1">
                        <a
                          href={`https://mempool.space/address/${address.address}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-data max-w-[200px] truncate text-sm"
                          title={address.address}
                        >
                          {formatAddress(address.address, 20)}
                        </a>
                        <CopyButton text={address.address} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={numCell}>{formatValue(address.balance_sat ?? 0)}</span>
                    </TableCell>
                    <TableCell>
                      <Chip variant="flat" size="sm" classNames={chipClassNames('neutral')}>
                        {address.script_pub_type || t('common.unknown')}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <Chip
                        variant="flat"
                        size="sm"
                        classNames={chipClassNames(address.reused ? 'warning' : 'success')}
                      >
                        {address.reused ? t('searchResults.reused') : t('searchResults.notReused')}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <Chip variant="flat" size="sm" classNames={chipClassNames(riskTone(address.riskLevel))}>
                        {address.riskLevel === 'High'
                          ? t('searchResults.highRisk')
                          : address.riskLevel === 'Medium'
                          ? t('searchResults.mediumRisk')
                          : t('searchResults.lowRisk')}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className={numCell}>{(address.created_block ?? 0).toLocaleString()}</span>
                        <span className={subCell}>{formatTimestamp(address.created_block_timestamp)}</span>
                      </div>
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
