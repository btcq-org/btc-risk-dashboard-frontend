import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { MetricSkeleton, Skeleton } from '../common/LoadingSkeleton'
import { AnimatedNumber } from '../common/AnimatedNumber'
import { HIGH_RISK_TYPES } from '../../utils/riskLevel'
import { Tooltip } from '../common/Tooltip'

const SAT = 100_000_000

const formatBTC = (satoshi: number) => {
  if (satoshi === 0) return '0'
  const btc = satoshi / SAT
  if (btc >= 1_000_000) return `${(btc / 1_000_000).toFixed(2)}M`
  if (btc >= 1_000) return `${(btc / 1_000).toFixed(2)}K`
  return btc.toFixed(8)
}

const formatUSD = (satoshi: number, bitcoinPrice: number) => {
  if (satoshi === 0 || bitcoinPrice === 0) return '$0'
  const usd = (satoshi / SAT) * bitcoinPrice
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(2)}B`
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(2)}M`
  if (usd >= 1_000) return `$${(usd / 1_000).toFixed(2)}K`
  return `$${usd.toFixed(2)}`
}

const formatUSDPrice = (value: number) =>
  `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** Shared derivations for the hero card and the overview grid. */
const useExposure = () => {
  const metrics = useDashboardStore((s) => s.metrics)
  const supplyStats = useDashboardStore((s) => s.supplyStats)
  const bitcoinPrice = useDashboardStore((s) => s.bitcoinPrice)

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

  return {
    metrics,
    bitcoinPrice,
    totalSupply,
    exposedBalance,
    totalAddressesIndexed,
    exposedAddresses,
    exposurePercentage: totalAddressesIndexed > 0 ? (exposedAddresses / totalAddressesIndexed) * 100 : 0,
    exposedBalancePercentage: totalSupply > 0 ? (exposedBalance / totalSupply) * 100 : 0,
    lastBlockHeight: metrics.currentBitcoinHeight ?? metrics.latestBlock?.height ?? 0,
    scannedAt: metrics.latestBlock?.ScannedAt,
  }
}

const InfoTip = ({ content }: { content: string }) => (
  <Tooltip content={content}>
    <button
      type="button"
      aria-label={content}
      className="inline-flex h-4 w-4 items-center justify-center rounded-full text-fg-muted transition-colors duration-300 ease-out hover:text-fg"
    >
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="6.67" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 7.33v4M8 5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  </Tooltip>
)

/**
 * Hero card: Bitcoin at quantum risk. Same build as the journey hero's
 * "Signature on the wire" card, with the QBTC coin drifting over its top edge.
 */
export const AtRiskCard = () => {
  const { t } = useTranslation()
  const x = useExposure()
  const balanceState = useResourceState('metrics', 'supply')
  const metricsState = useResourceState('metrics')

  const barPct = Math.max(2, Math.min(100, x.exposedBalancePercentage))

  return (
    <div className="relative mx-auto w-full max-w-md">
      <img
        src="/brand/qbtc-mark-large.webp"
        alt="The QBTC coin, a gold disc with the slash, B and chevron mark"
        width={1024}
        height={1024}
        className="coin-drift relative z-10 mx-auto w-44 md:w-56"
        fetchPriority="high"
      />
      <section
        aria-labelledby="at-risk-heading"
        aria-busy={balanceState.initial || balanceState.refreshing || undefined}
        className="panel relative -mt-8 px-6 pb-6 pt-12"
      >
        {balanceState.refreshing && <span className="loading-rule" aria-hidden />}
        <div className="flex items-center justify-between gap-3">
          <h2 id="at-risk-heading" className="label-caps flex items-center gap-1.5">
            {t('metrics.atRisk')}
            <InfoTip content={t('metrics.exposedBalanceInfo')} />
          </h2>
          <p className="mono flex items-center gap-2 text-xs text-fg-muted">
            <span className="live-dot animate-pulse-dot" aria-hidden />
            {t('common.live')}
          </p>
        </div>

        <dl className="mt-6">
          <dt className="mono flex justify-between text-sm">
            <span className="text-fg-muted">{t('metrics.exposedBalance')}</span>
            {!balanceState.initial && x.bitcoinPrice > 0 && (
              <span className="text-fg">{formatUSD(x.exposedBalance, x.bitcoinPrice)}</span>
            )}
          </dt>
          {balanceState.initial ? (
            <dd className="mt-3 space-y-4">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-2 w-full rounded-full" />
              <Skeleton className="h-3 w-40" />
            </dd>
          ) : (
            <>
              <dd className="mono mt-2 text-4xl tracking-tight text-fg md:text-5xl">
                <span className="text-fg-muted">₿</span>{' '}
                <AnimatedNumber value={x.exposedBalance} duration={1800} formatter={formatBTC} fromZero flashOnChange />
              </dd>
              <dd className="bar-track mt-4" aria-hidden>
                <div className="bar-fill" style={{ width: `${barPct}%`, ['--d' as string]: '300ms' }} />
              </dd>
              <dd className="mono mt-3 text-sm text-accent">
                {x.totalSupply > 0
                  ? `≈ ${x.exposedBalancePercentage.toFixed(2)}% ${t('metrics.ofCirculating')}`
                  : '—'}
              </dd>
            </>
          )}
        </dl>

        <div className="mt-6 border-t border-rule pt-4 text-sm text-fg-muted">
          {metricsState.initial ? (
            <Skeleton className="h-3.5 w-52" />
          ) : (
            <>
              {t('metrics.bitcoinBlock')}{' '}
              <span className="mono text-fg">{x.lastBlockHeight > 0 ? x.lastBlockHeight.toLocaleString() : '—'}</span>
              {x.scannedAt && (
                <>
                  {' · '}
                  {t('metrics.scanned')} <span className="mono">{new Date(x.scannedAt).toLocaleTimeString()}</span>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}

/** One cell of the overview grid; shows its own skeleton while its source loads. */
const Metric = ({
  label,
  loading,
  value,
  sub,
  refreshing,
}: {
  label: ReactNode
  loading: boolean
  value: ReactNode
  sub?: ReactNode
  refreshing?: boolean
}) => (
  <div className="relative flex min-h-[132px] flex-col justify-between gap-4 p-6">
    {refreshing && <span className="loading-rule" aria-hidden />}
    <dt className="label-caps flex items-center gap-1.5">{label}</dt>
    {loading ? (
      <dd>
        <MetricSkeleton />
      </dd>
    ) : (
      <dd>
        <p className="mono text-2xl leading-tight tracking-tight text-fg [overflow-wrap:anywhere] md:text-3xl">{value}</p>
        {sub && <p className="mono mt-2 text-sm text-fg-muted">{sub}</p>}
      </dd>
    )}
  </div>
)

/** Overview grid of the dashboard's headline metrics. */
export const MetricsCards = () => {
  const { t } = useTranslation()
  const x = useExposure()
  const metricsState = useResourceState('metrics')
  const supplyState = useResourceState('supply')
  const priceState = useResourceState('price')
  const balanceState = useResourceState('metrics', 'supply')

  return (
    <section aria-labelledby="overview-heading" className="panel overflow-hidden">
      <h2 id="overview-heading" className="sr-only">
        {t('metrics.overview')}
      </h2>
      <dl className="grid grid-cols-1 divide-y divide-rule sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3 [&>*]:border-rule sm:max-lg:[&>*:nth-child(-n+4)]:border-b sm:max-lg:[&>*:nth-child(odd)]:border-r lg:[&>*:nth-child(-n+3)]:border-b lg:[&>*:not(:nth-child(3n))]:border-r">
        <Metric
          label={t('metrics.btcPrice')}
          loading={priceState.initial}
          refreshing={priceState.refreshing}
          value={
            x.bitcoinPrice > 0 ? (
              <AnimatedNumber value={x.bitcoinPrice} formatter={formatUSDPrice} fromZero flashOnChange duration={1500} />
            ) : (
              '—'
            )
          }
        />
        <Metric
          label={t('metrics.totalSupply')}
          loading={supplyState.initial}
          refreshing={supplyState.refreshing}
          value={
            <>
              <AnimatedNumber value={x.totalSupply} formatter={formatBTC} fromZero flashOnChange duration={1500} />
              <span className="text-fg-muted"> BTC</span>
            </>
          }
          sub={x.bitcoinPrice > 0 ? formatUSD(x.totalSupply, x.bitcoinPrice) : undefined}
        />
        <Metric
          label={t('metrics.addressesIndexed')}
          loading={metricsState.initial}
          refreshing={metricsState.refreshing}
          value={<AnimatedNumber value={x.totalAddressesIndexed} fromZero flashOnChange duration={1500} />}
        />
        <Metric
          label={
            <>
              {t('metrics.exposedAddresses')}
              <InfoTip content={t('metrics.exposedAddressesInfo')} />
            </>
          }
          loading={metricsState.initial}
          refreshing={metricsState.refreshing}
          value={
            <span className="text-danger">
              <AnimatedNumber value={x.exposedAddresses} fromZero flashOnChange duration={1500} />
            </span>
          }
          sub={x.totalAddressesIndexed > 0 ? `${x.exposurePercentage.toFixed(2)}% ${t('metrics.ofTotal')}` : undefined}
        />
        <Metric
          label={t('metrics.lastBlock')}
          loading={metricsState.initial}
          refreshing={metricsState.refreshing}
          value={
            x.lastBlockHeight > 0 ? (
              <AnimatedNumber value={x.lastBlockHeight} fromZero flashOnChange duration={1500} />
            ) : (
              '—'
            )
          }
        />
        <Metric
          label={t('metrics.exposedBalance')}
          loading={balanceState.initial}
          refreshing={balanceState.refreshing}
          value={
            <>
              <AnimatedNumber value={x.exposedBalance} formatter={formatBTC} fromZero flashOnChange duration={1500} />
              <span className="text-fg-muted"> BTC</span>
            </>
          }
          sub={
            x.totalSupply > 0
              ? `${x.exposedBalancePercentage.toFixed(2)}% ${t('metrics.ofTotal')} · ${formatUSD(x.exposedBalance, x.bitcoinPrice)}`
              : formatUSD(x.exposedBalance, x.bitcoinPrice)
          }
        />
      </dl>
    </section>
  )
}
