import type { SearchResult, AddressStatusResult, UTXOSearchResult } from '../../types/dashboard'
import type { CSSProperties } from 'react'
import { Chip, Button } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { calculateUTXORiskLevel, HIGH_RISK_TYPES } from '../../utils/riskLevel'
import { CopyButton } from '../common/CopyButton'
import { Tooltip } from '../common/Tooltip'
import { AiOutlineQuestionCircle } from 'react-icons/ai'
import { useDashboardStore } from '../../stores/dashboardStore'
import { Panel } from '../common/Panel'
import { SearchResultsSkeleton } from '../common/LoadingSkeleton'
import { chipClassNames, riskTone } from '../common/tableStyles'

interface SearchResultsProps {
  results: SearchResult[]
  isLoading: boolean
  query: string
}

// Type guard to check if result is AddressStatusResult
const isAddressStatus = (result: SearchResult): result is AddressStatusResult => {
  return result.source === 'address_status'
}

// Type guard to check if result is UTXOSearchResult
const isUTXOResult = (result: SearchResult): result is UTXOSearchResult => {
  return result.source === 'utxos'
}

const formatValue = (valueSat: number) => {
  return (valueSat / 100_000_000).toFixed(8)
}

const formatUSD = (satoshi: number, bitcoinPrice: number) => {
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

const formatAddress = (address: string, maxLength: number = 20) => {
  if (!address) return ''
  if (address.length <= maxLength) return address
  return `${address.slice(0, maxLength - 3)}...`
}

const formatTimestamp = (nanoseconds: number) => {
  if (!nanoseconds || nanoseconds === 0) return 'N/A'
  // Convert nanoseconds to milliseconds
  const milliseconds = nanoseconds / 1_000_000
  const date = new Date(milliseconds)
  return date.toLocaleString()
}

const getRiskScoreColor = (score: number) => {
  if (score >= 7) return 'text-danger'
  if (score >= 4) return 'text-accent'
  return 'text-success'
}

const getRiskScoreFill = (score: number) => {
  if (score >= 7) return 'var(--qb-danger)'
  if (score >= 4) return 'var(--color-accent-fill)'
  return 'var(--qb-success)'
}

// Single-div progress bar, as on qbtc.net's at-risk panel: the percentage is
// baked into the background with two hard colour stops at the same offset.
const riskBarStyle = (score: number): CSSProperties => {
  const pct = Math.max(0, Math.min(100, (score / 10) * 100))
  const color = getRiskScoreFill(score)
  const rest = `color-mix(in srgb, ${color} 22%, transparent)`
  return {
    background: `linear-gradient(to right, ${color} 0, ${color} ${pct}%, ${rest} ${pct}%, ${rest} 100%)`,
  }
}

const RiskBar = ({ score, thin = false }: { score: number; thin?: boolean }) => (
  <div
    className={`risk-progress rise rise-1 ${thin ? '!h-1.5' : ''}`}
    aria-hidden="true"
    style={riskBarStyle(score)}
  />
)

const Field = ({ label, children }: { label: React.ReactNode; children: React.ReactNode }) => (
  <div className="min-w-0">
    <dt className="label-caps">{label}</dt>
    <dd className="mt-1.5 font-tech tnum text-sm text-fg">{children}</dd>
  </div>
)

export const SearchResults = ({ results, isLoading, query }: SearchResultsProps) => {
  const { t } = useTranslation()
  const { bitcoinPrice } = useDashboardStore()

  const getScoreLabel = (score: number) => {
    if (score >= 7) return t('searchResults.highScore')
    if (score >= 4) return t('searchResults.mediumScore')
    return t('searchResults.lowScore')
  }

  const riskLabel = (level: string) =>
    level === 'High' ? t('searchResults.highRisk') : level === 'Medium' ? t('searchResults.mediumRisk') : t('searchResults.lowRisk')

  if (isLoading) {
    return (
      <Panel eyebrow={t('search.eyebrow')} title={t('search.results')} reveal={false} refreshing>
        <div className="p-4 sm:p-6">
          <p className="sr-only">{t('common.searching')}</p>
          <SearchResultsSkeleton />
        </div>
      </Panel>
    )
  }

  if (!query) {
    return null
  }

  if (results.length === 0) {
    return (
      <Panel eyebrow={t('search.eyebrow')} title={t('search.results')} reveal={false}>
        <div className="px-4 py-10 sm:px-6">
          <p className="label-caps text-fg">{t('search.noResults')}</p>
          <p className="mt-3 text-sm text-fg-muted">
            {t('search.noResultsFor')} <span className="font-tech break-all text-fg">{query}</span>
          </p>
        </div>
      </Panel>
    )
  }

  return (
    <Panel eyebrow={t('search.eyebrow')} title={t('search.results')} reveal={false}>
      <p className="px-4 pt-4 text-sm text-fg-muted sm:px-6">
        <span className="font-tech tnum text-fg">{results.length}</span>{' '}
        {t('search.result', { count: results.length })} {t('search.foundFor')}{' '}
        <span className="font-tech break-all text-fg">{query}</span>
      </p>
      <div className="divide-y divide-rule">
        {results.map((result, index) => {
          // Render Address Status Result
          if (isAddressStatus(result)) {
            const riskLevel = calculateUTXORiskLevel(result.script_pub_type, result.reused)
            const isCompromised = riskLevel === 'High'

            // Determine compromise reason
            const getCompromiseReason = () => {
              if (HIGH_RISK_TYPES.includes(result.script_pub_type)) {
                return t('searchResults.compromiseReasonBadType', { type: result.script_pub_type })
              }
              if (result.reused) {
                return t('searchResults.compromiseReasonReuse')
              }
              return t('searchResults.compromiseReasonGeneric')
            }

            return (
              <article key={index} className="rise rise-0 px-4 py-6 sm:px-6">
                <div className="mb-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="label-caps text-fg">{t('searchResults.addressStatus')}</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip variant="flat" size="sm" classNames={chipClassNames(riskTone(riskLevel))}>
                        {riskLabel(riskLevel)}
                      </Chip>
                      <Chip variant="flat" size="sm" classNames={chipClassNames(result.reused ? 'warning' : 'success')}>
                        {result.reused ? t('searchResults.reused') : t('searchResults.notReused')}
                      </Chip>
                      <Tooltip
                        content={
                          <div className="space-y-2">
                            <div>
                              <p className="font-semibold mb-1">
                                {isCompromised ? t('searchResults.compromised') : t('searchResults.notCompromised')}
                              </p>
                              <p className="text-xs">
                                {isCompromised
                                  ? getCompromiseReason()
                                  : t('searchResults.notCompromisedDesc')
                                }
                              </p>
                            </div>
                            {isCompromised && (
                              <div>
                                <p className="font-semibold mb-1">{t('searchResults.risk')}:</p>
                                <p className="text-xs">{riskLabel(riskLevel)}</p>
                              </div>
                            )}
                          </div>
                        }
                        position="top"
                      >
                        <Button
                          isIconOnly
                          variant="light"
                          size="sm"
                          aria-label={t('searchResults.risk')}
                          className="text-fg-muted transition-colors hover:text-fg"
                        >
                          <AiOutlineQuestionCircle className="h-4 w-4" />
                        </Button>
                      </Tooltip>
                    </div>
                  </div>
                  <div className="flex min-w-0 items-center gap-1">
                    <a
                      href={`https://mempool.space/address/${result.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-data max-w-[300px] truncate text-sm sm:text-base"
                      title={result.address}
                    >
                      {formatAddress(result.address, 30)}
                    </a>
                    <CopyButton text={result.address} />
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
                  <Field label={t('searchResults.balance')}>
                    {formatValue(result.balance_sat)} BTC
                    {bitcoinPrice > 0 && (
                      <span className="mt-0.5 block text-xs text-fg-muted">{formatUSD(result.balance_sat, bitcoinPrice)}</span>
                    )}
                  </Field>
                  <Field label={t('searchResults.utxoCount')}>{result.utxo_count.toLocaleString()}</Field>
                  <Field label={t('searchResults.scriptType')}>{result.script_pub_type}</Field>
                  <Field label={t('searchResults.createdBlock')}>{result.created_block.toLocaleString()}</Field>
                  {result.created_block_timestamp && (
                    <Field label={t('searchResults.createdBlockTimestamp')}>
                      {formatTimestamp(result.created_block_timestamp)}
                    </Field>
                  )}
                </dl>

                {/* Risk Scores Section */}
                {(result.risk_score !== undefined || result.balance_risk_score !== undefined || result.age_risk_score !== undefined) && (
                  <div className="mt-6 border border-rule bg-page/60 p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="label-caps text-fg">{t('searchResults.riskAssessment')}</h4>
                      {result.risk_score !== undefined && (
                        <Chip
                          variant="flat"
                          size="sm"
                          classNames={chipClassNames(
                            result.risk_score >= 7 ? 'danger' : result.risk_score >= 4 ? 'warning' : 'success'
                          )}
                        >
                          {getScoreLabel(result.risk_score)}
                        </Chip>
                      )}
                    </div>
                    <div className="space-y-4">
                      {/* Overall Risk Score */}
                      {result.risk_score !== undefined && (
                        <div>
                          <div className="mb-2 flex items-baseline justify-between gap-2">
                            <span className="label-caps">{t('searchResults.overallRiskScore')}</span>
                            <span className={`font-tech tnum text-xl ${getRiskScoreColor(result.risk_score)}`}>
                              {result.risk_score.toFixed(2)}/10
                            </span>
                          </div>
                          <RiskBar score={result.risk_score} />
                        </div>
                      )}

                      {/* Breakdown Scores */}
                      {(result.balance_risk_score !== undefined || result.age_risk_score !== undefined) && (
                        <div className="grid grid-cols-1 gap-4 border-t border-rule pt-4 md:grid-cols-2">
                          {result.balance_risk_score !== undefined && (
                            <div>
                              <div className="mb-2 flex items-baseline justify-between gap-2">
                                <span className="label-caps">{t('searchResults.balanceRisk')}</span>
                                <span className={`font-tech tnum text-sm ${getRiskScoreColor(result.balance_risk_score)}`}>
                                  {result.balance_risk_score.toFixed(2)}/10
                                </span>
                              </div>
                              <RiskBar score={result.balance_risk_score} thin />
                            </div>
                          )}

                          {result.age_risk_score !== undefined && (
                            <div>
                              <div className="mb-2 flex items-baseline justify-between gap-2">
                                <span className="label-caps">{t('searchResults.ageRisk')}</span>
                                <span className={`font-tech tnum text-sm ${getRiskScoreColor(result.age_risk_score)}`}>
                                  {result.age_risk_score.toFixed(2)}/10
                                </span>
                              </div>
                              <RiskBar score={result.age_risk_score} thin />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            )
          }

          // Render UTXO Result
          if (isUTXOResult(result)) {
            const riskLevel = calculateUTXORiskLevel(result.script_pub_type, false)
            return (
              <article key={index} className="rise rise-0 px-4 py-6 sm:px-6">
                <div className="mb-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="label-caps text-fg">{t('searchResults.utxoDetails')}</h3>
                    <Chip variant="flat" size="sm" classNames={chipClassNames(riskTone(riskLevel))}>
                      {riskLevel} Risk
                    </Chip>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div className="flex min-w-0 items-center gap-1">
                      <a
                        href={`https://mempool.space/tx/${result.txid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-data max-w-[250px] truncate text-sm"
                        title={result.txid}
                      >
                        {t('searchResults.txid')} {formatAddress(result.txid, 20)}
                      </a>
                      <CopyButton text={result.txid} />
                    </div>
                    <span className="font-tech tnum text-sm text-fg-muted">{t('searchResults.vout')} {result.vout}</span>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
                  <div className="col-span-2 min-w-0 md:col-span-1">
                    <dt className="label-caps">{t('searchResults.address')}</dt>
                    <dd className="mt-1.5 flex min-w-0 items-center gap-1">
                      <a
                        href={`https://mempool.space/address/${result.address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-data max-w-[300px] truncate text-sm"
                        title={result.address}
                      >
                        {formatAddress(result.address, 30)}
                      </a>
                      <CopyButton text={result.address} />
                    </dd>
                  </div>
                  <Field label={t('searchResults.value')}>
                    {formatValue(result.value_sat)} BTC
                    {bitcoinPrice > 0 && (
                      <span className="mt-0.5 block text-xs text-fg-muted">{formatUSD(result.value_sat, bitcoinPrice)}</span>
                    )}
                  </Field>
                  <div className="min-w-0">
                    <dt className="label-caps">{t('searchResults.status')}</dt>
                    <dd className="mt-1.5">
                      <Chip variant="flat" size="sm" classNames={chipClassNames(result.spent ? 'danger' : 'success')}>
                        {result.spent ? t('searchResults.spent') : t('searchResults.unspent')}
                      </Chip>
                    </dd>
                  </div>
                  <Field label={t('searchResults.scriptType')}>{result.script_pub_type}</Field>
                  <Field label={t('searchResults.createdBlock')}>{result.created_block.toLocaleString()}</Field>
                  {result.spent && (
                    <>
                      <div className="min-w-0">
                        <dt className="label-caps">{t('searchResults.spentByTxid')}</dt>
                        <dd className="mt-1.5 break-all text-sm">
                          <a
                            href={`https://mempool.space/tx/${result.spent_by_txid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-data"
                          >
                            {result.spent_by_txid?.slice(0, 16)}...
                          </a>
                        </dd>
                      </div>
                      <Field label={t('searchResults.spentBlock')}>{result.spent_block?.toLocaleString() || 'N/A'}</Field>
                    </>
                  )}
                </dl>
              </article>
            )
          }

          return null
        })}
      </div>
    </Panel>
  )
}
