import { Link } from 'react-router-dom'
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Chip } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { Panel } from '../common/Panel'
import { TableSkeleton } from '../common/LoadingSkeleton'
import { dataTableClassNames, chipClassNames, numCell, subCell, type ChipTone } from '../common/tableStyles'

type ExposureCategory = 'bad_type' | 'reuse' | 'none'

const EXPOSURE_COLORS: Record<ExposureCategory, ChipTone> = {
  bad_type: 'danger',
  reuse: 'warning',
  none: 'success'
}

export const UTXOTypesTable = ({ showDetailsLink = false }: { showDetailsLink?: boolean }) => {
  const { t } = useTranslation()
  const metrics = useDashboardStore((s) => s.metrics)
  const bitcoinPrice = useDashboardStore((s) => s.bitcoinPrice)
  const fetchMetrics = useDashboardStore((s) => s.fetchMetrics)
  const { initial, refreshing, failed } = useResourceState('metrics')
  const scriptTypeStats = metrics.scriptTypeExposureStats || []
  const excludedTypes = new Set(['unknown', 'op_return', 'nonstandard', 'bech32'])
  const filteredStats = scriptTypeStats.filter(
    stat => !excludedTypes.has((stat.scriptType || '').toLowerCase())
  )

  const EXPOSURE_LABELS: Record<ExposureCategory, string> = {
    bad_type: t('charts.exposedBadType'),
    reuse: t('charts.exposedReuse'),
    none: t('charts.notExposed')
  }

  const header = {
    title: t('tables.scriptTypesTitle'),
    actions: (
      <>
        <span>{t('tables.sortedByExposed')}</span>
        {showDetailsLink && (
          <Link to="/script-types" className="link font-medium">
            {t('tables.viewDetails')} →
          </Link>
        )}
      </>
    ),
  }

  if (initial || failed) {
    return (
      <Panel {...header} failed={failed} onRetry={fetchMetrics}>
        <div className="px-4 sm:px-6">
          <TableSkeleton bare rows={6} columns={7} />
        </div>
      </Panel>
    )
  }

  if (filteredStats.length === 0) {
    return null
  }

  const totalAddresses = filteredStats.reduce((sum, stat) => sum + stat.totalCount, 0)
  const sortedStats = [...filteredStats].sort((a, b) => b.exposedSat - a.exposedSat)

  const formatCount = (count: number) => {
    if (count === 0) {
      return t('common.na')
    }
    return count.toLocaleString()
  }

  const formatBalance = (satoshi: number) => {
    if (satoshi === 0) return '0'
    const btc = satoshi / 100_000_000
    if (btc >= 1_000_000) {
      return `${(btc / 1_000_000).toFixed(2)}M BTC`
    } else if (btc >= 1_000) {
      return `${(btc / 1_000).toFixed(2)}K BTC`
    } else {
      return `${btc.toFixed(8)} BTC`
    }
  }

  const formatUSD = (satoshi: number) => {
    if (satoshi === 0 || bitcoinPrice === 0) return '$0'
    const btc = satoshi / 100_000_000
    const usd = btc * bitcoinPrice
    if (usd >= 1_000_000_000) {
      return `$${(usd / 1_000_000_000).toFixed(2)}B`
    } else if (usd >= 1_000_000) {
      return `$${(usd / 1_000_000).toFixed(2)}M`
    } else if (usd >= 1_000) {
      return `$${(usd / 1_000).toFixed(2)}K`
    } else {
      return `$${usd.toFixed(2)}`
    }
  }

  const calculatePercentage = (value: number, total: number) => {
    if (value === 0 || total === 0) {
      return t('common.na')
    }
    return ((value / total) * 100).toFixed(2)
  }

  return (
    <Panel {...header} refreshing={refreshing}>
        <div className="overflow-x-auto">
          <Table
            aria-label="UTXO types table"
            removeWrapper
            classNames={dataTableClassNames}
          >
            <TableHeader>
              <TableColumn>{t('tables.scriptType')}</TableColumn>
              <TableColumn className="text-right">{t('tables.totalAddresses')}</TableColumn>
              <TableColumn className="text-right">{t('tables.exposedCount')}</TableColumn>
              <TableColumn className="text-right">{t('tables.safeCount')}</TableColumn>
              <TableColumn className="text-right">{t('tables.totalBalance')}</TableColumn>
              <TableColumn className="text-right">{t('tables.exposedBalance')}</TableColumn>
              <TableColumn>{t('searchResults.status')}</TableColumn>
            </TableHeader>
          <TableBody emptyContent={t('tables.noAddressesFound')}>
              {sortedStats.map(stat => {
                const exposureLabel = EXPOSURE_LABELS[stat.exposureCategory]
                const exposureColor = EXPOSURE_COLORS[stat.exposureCategory]
                const scriptTypeShare = calculatePercentage(stat.totalCount, totalAddresses)
                const exposedShareOfType = calculatePercentage(stat.exposedCount, stat.totalCount)
                const safeShareOfType = calculatePercentage(stat.safeCount, stat.totalCount)
                const exposedBalanceShare = calculatePercentage(stat.exposedSat, stat.totalSat)
                const safeBalanceShare = calculatePercentage(stat.safeSat, stat.totalSat)

                return (
                  <TableRow key={stat.scriptType}>
                    <TableCell>
                      <span className="font-tech text-sm font-medium text-fg">
                        {stat.scriptType}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-end text-right">
                        <span className={numCell}>
                          {formatCount(stat.totalCount)}
                        </span>
                        <span className={subCell}>
                          {scriptTypeShare === 'N/A' ? '0.00' : scriptTypeShare}% of all addresses
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-end text-right">
                        <span className={`${numCell} !text-danger`}>
                          {formatCount(stat.exposedCount)}
                        </span>
                        <span className={subCell}>
                          {exposedShareOfType === 'N/A' ? '0.00' : exposedShareOfType}% of this type
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-end text-right">
                        <span className={`${numCell} !text-success`}>
                          {formatCount(stat.safeCount)}
                        </span>
                        <span className={subCell}>
                          {safeShareOfType === 'N/A' ? '0.00' : safeShareOfType}% of this type
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-end text-right">
                        <span className={numCell}>
                          {formatBalance(stat.totalSat)}
                        </span>
                        {bitcoinPrice > 0 && (
                          <span className={subCell}>
                            {formatUSD(stat.totalSat)}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-end text-right">
                        <span className={`${numCell} !text-danger`}>
                          {formatBalance(stat.exposedSat)}
                        </span>
                        <span className={subCell}>
                          {exposedBalanceShare === 'N/A' ? '0.00' : exposedBalanceShare}% of this type&apos;s balance
                        </span>
                        {stat.safeSat > 0 && (
                          <span className={subCell}>
                            Safe: {formatBalance(stat.safeSat)} ({safeBalanceShare === 'N/A' ? '0.00' : safeBalanceShare}%)
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip
                        variant="flat"
                        size="sm"
                        classNames={chipClassNames(exposureColor)}
                      >
                        {exposureLabel}
                      </Chip>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
    </Panel>
  )
}

