import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { Skeleton } from '../common/LoadingSkeleton'
import { AnimatedNumber } from '../common/AnimatedNumber'
import { HIGH_RISK_TYPES } from '../../utils/riskLevel'
import { Tooltip } from '../common/Tooltip'

const SAT = 100_000_000

const formatUSD = (satoshi: number, bitcoinPrice: number) => {
  if (satoshi === 0 || bitcoinPrice === 0) return '$0'
  const usd = (satoshi / SAT) * bitcoinPrice
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(1)}B`
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(1)}M`
  if (usd >= 1_000) return `$${(usd / 1_000).toFixed(1)}K`
  return `$${usd.toFixed(2)}`
}

/** Whole BTC with grouping, e.g. 20,147,343 BTC. Small values keep 8 decimals. */
const formatBTCFull = (satoshi: number) => {
  const btc = satoshi / SAT
  if (btc >= 1000) return Math.round(btc).toLocaleString('en-US')
  return btc.toLocaleString('en-US', { maximumFractionDigits: 8 })
}

/** Short BTC, e.g. 4.60M. */
const formatBTCShort = (satoshi: number) => {
  const btc = satoshi / SAT
  if (btc >= 1_000_000) return `${(btc / 1_000_000).toFixed(2)}M`
  if (btc >= 1_000) return `${(btc / 1_000).toFixed(2)}K`
  return btc.toFixed(2)
}

const formatUSDPrice = (value: number) =>
  `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const timeAgo = (iso: string | undefined) => {
  if (!iso) return null
  const then = new Date(iso.replace(' ', 'T')).getTime()
  if (Number.isNaN(then)) return null
  const mins = Math.max(0, Math.round((Date.now() - then) / 60_000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  return hours < 24 ? `${hours} h ago` : `${Math.round(hours / 24)} d ago`
}

const InfoTip = ({ content }: { content: string }) => (
  <Tooltip content={content}>
    <button
      type="button"
      aria-label={content}
      className="inline-flex h-4 w-4 items-center justify-center rounded-full text-fg-faint transition-colors hover:text-fg"
    >
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="6.67" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 7.33v4M8 5h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </button>
  </Tooltip>
)

/** One label/value stat; shows its own skeleton while its data loads. */
const Stat = ({
  label,
  loading,
  value,
  sub,
  className = '',
}: {
  label: ReactNode
  loading: boolean
  value: ReactNode
  sub?: ReactNode
  className?: string
}) => (
  <div className={className}>
    <dt className="label-caps flex items-center gap-1.5">{label}</dt>
    {loading ? (
      <dd className="mt-2 space-y-1.5">
        <Skeleton className="h-5 w-36" />
        {sub !== undefined && <Skeleton className="h-3 w-20" />}
      </dd>
    ) : (
      <>
        <dd className="mono mt-1.5 text-lg text-fg">{value}</dd>
        {sub && <dd className="mono mt-0.5 text-xs text-fg-muted">{sub}</dd>}
      </>
    )}
  </div>
)

const columnClass = 'flex flex-col gap-4 px-6 py-5'
const splitClass = 'border-t border-rule pt-4'

/** The overview card under the hero: price, supply, addresses, exposure. */
export const MetricsCards = () => {
  const { t } = useTranslation()
  const metrics = useDashboardStore((s) => s.metrics)
  const supplyStats = useDashboardStore((s) => s.supplyStats)
  const bitcoinPrice = useDashboardStore((s) => s.bitcoinPrice)
  const metricsState = useResourceState('metrics')
  const supplyState = useResourceState('supply')
  const priceState = useResourceState('price')
  const balanceState = useResourceState('metrics', 'supply')
  const refreshing = metricsState.refreshing || supplyState.refreshing || priceState.refreshing

  const scriptTypeBalances = supplyStats.script_type_balances || {}
  const totalSupply = supplyStats.total_supply_sat || 0
  const riskyTypes = new Set([...HIGH_RISK_TYPES.map((type) => type.toLowerCase()), 'unknown', 'nonstandard'])
  const fallbackExposedBalance = Object.entries(scriptTypeBalances).reduce(
    (sum, [type, balance]) => (riskyTypes.has(type.toLowerCase()) ? sum + (balance || 0) : sum),
    0
  )
  const exposedBalance = metrics.exposedBalanceSat ?? fallbackExposedBalance
  const totalAddressesIndexed = metrics.addressesIndexed || metrics.addressCount || 0
  const exposedAddresses = metrics.exposedAddressCount ?? 0
  const exposurePercentage = totalAddressesIndexed > 0 ? (exposedAddresses / totalAddressesIndexed) * 100 : 0
  const exposedBalancePercentage = totalSupply > 0 ? (exposedBalance / totalSupply) * 100 : 0
  const lastBlockHeight = metrics.currentBitcoinHeight ?? metrics.latestBlock?.height ?? 0
  const scanned = timeAgo(metrics.latestBlock?.ScannedAt)

  // Split of the exposed balance by cause.
  const stats = metrics.scriptTypeExposureStats || []
  const reuseSat = stats.filter((s) => s.exposureCategory === 'reuse').reduce((a, s) => a + s.exposedSat, 0)
  const badTypeSat = stats.filter((s) => s.exposureCategory === 'bad_type').reduce((a, s) => a + s.exposedSat, 0)

  return (
    <section
      aria-label={t('metrics.overview')}
      aria-busy={refreshing || undefined}
      className="panel grid grid-cols-1 shadow-[0_4px_16px_rgba(17,18,20,0.06)] sm:grid-cols-2 xl:grid-cols-4 [&>*]:border-rule max-sm:[&>*:not(:last-child)]:border-b sm:max-xl:[&>*:nth-child(-n+2)]:border-b sm:max-xl:[&>*:nth-child(odd)]:border-r xl:[&>*:not(:last-child)]:border-r"
    >
      {refreshing && <span className="loading-rule" aria-hidden />}

      <dl className={columnClass}>
        <Stat
          label={t('metrics.btcPrice')}
          loading={priceState.initial}
          value={bitcoinPrice > 0 ? <AnimatedNumber value={bitcoinPrice} formatter={formatUSDPrice} flashOnChange /> : '—'}
        />
        <Stat
          className={splitClass}
          label={t('metrics.totalSupply')}
          loading={supplyState.initial}
          value={<><AnimatedNumber value={totalSupply} formatter={formatBTCFull} flashOnChange /> BTC</>}
          sub={bitcoinPrice > 0 ? formatUSD(totalSupply, bitcoinPrice) : ''}
        />
      </dl>

      <dl className={columnClass}>
        <Stat
          label={t('metrics.addressesIndexed')}
          loading={metricsState.initial}
          value={<AnimatedNumber value={totalAddressesIndexed} flashOnChange />}
        />
        <Stat
          className={splitClass}
          label={<>{t('metrics.exposedAddresses')}<InfoTip content={t('metrics.exposedAddressesInfo')} /></>}
          loading={metricsState.initial}
          value={<span className="text-danger"><AnimatedNumber value={exposedAddresses} flashOnChange /></span>}
          sub={totalAddressesIndexed > 0 ? `${exposurePercentage.toFixed(2)}% ${t('metrics.ofIndexed')}` : ''}
        />
      </dl>

      <dl className={columnClass}>
        <Stat
          label={<>{t('metrics.exposedBalance')}<InfoTip content={t('metrics.exposedBalanceInfo')} /></>}
          loading={balanceState.initial}
          value={<><AnimatedNumber value={exposedBalance} formatter={formatBTCFull} flashOnChange /> BTC</>}
          sub={bitcoinPrice > 0 ? formatUSD(exposedBalance, bitcoinPrice) : ''}
        />
        <Stat
          className={splitClass}
          label={t('metrics.lastBlock')}
          loading={metricsState.initial}
          value={lastBlockHeight > 0 ? <AnimatedNumber value={lastBlockHeight} flashOnChange /> : '—'}
          sub={scanned ? t('metrics.scannedAgo', { time: scanned }) : ''}
        />
      </dl>

      <div className={`${columnClass} gap-2.5`}>
        <p className="label-caps">{t('metrics.supplyAtRisk')}</p>
        {balanceState.initial ? (
          <div className="space-y-3" aria-busy>
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-2 w-full rounded-full" />
            <Skeleton className="h-3 w-56" />
          </div>
        ) : (
          <>
            <p className="mono m-0 text-[34px] font-medium leading-tight tracking-tight text-fg">
              {totalSupply > 0 ? `${exposedBalancePercentage.toFixed(2)}%` : '—'}
            </p>
            <div className="bar-track" aria-hidden>
              <div className="bar-fill" style={{ width: `${Math.min(100, exposedBalancePercentage)}%` }} />
            </div>
            <p className="m-0 text-xs text-fg-muted">
              {t('metrics.byReuse')} {formatBTCShort(reuseSat)} BTC · {t('metrics.byScriptType')} {formatBTCShort(badTypeSat)} BTC
            </p>
          </>
        )}
      </div>
    </section>
  )
}
