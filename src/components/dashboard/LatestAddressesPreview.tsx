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

export const LatestAddressesPreview = () => {
  const { t } = useTranslation()
  const latestAddresses = useDashboardStore((s) => s.latestAddresses)
  const fetchLatestAddresses = useDashboardStore((s) => s.fetchLatestAddresses)
  const { initial, refreshing, failed } = useResourceState('addresses')

  // Calculate risk levels and limit to 5 rows
  const addressesWithRisk = latestAddresses.slice(0, 5).map((address) => ({
    ...address,
    riskLevel: calculateUTXORiskLevel(address.script_pub_type, address.reused || false),
  }))

  return (
    <Panel
      eyebrow={t('latest.eyebrow')}
      title={t('latest.latestAddresses')}
      refreshing={refreshing}
      failed={failed}
      onRetry={fetchLatestAddresses}
      footer={
        <Link to="/addresses" className="panel-cta">
          {t('latest.viewAll').replace(/\s*→\s*$/, '')} <span className="arrow" aria-hidden>→</span>
        </Link>
      }
    >
      {initial ? (
        <TableSkeleton bare rows={5} columns={5} />
      ) : (
        <div className="overflow-x-auto px-4 sm:px-6">
          <Table aria-label="Latest addresses preview table" removeWrapper classNames={dataTableClassNames}>
            <TableHeader>
              <TableColumn>{t('tables.address')}</TableColumn>
              <TableColumn>{t('tables.balanceBtc')}</TableColumn>
              <TableColumn>{t('tables.reused')}</TableColumn>
              <TableColumn>{t('tables.type')}</TableColumn>
              <TableColumn>{t('tables.risk')}</TableColumn>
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
                    <span className={numCell}>{formatValue(address.balance_sat)}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`label-caps ${address.reused ? '!text-accent' : '!text-success'}`}>
                      {address.reused ? t('searchResults.reused') : t('searchResults.notReused')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-tech text-xs text-fg-muted">{address.script_pub_type}</span>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Panel>
  )
}
