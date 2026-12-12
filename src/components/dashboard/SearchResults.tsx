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
  if (score >= 7) return '#E46A6A'
  if (score >= 4) return '#FFA533'
  return '#4CB878'
}

// Single-div progress bar: the percentage is baked into the background with
// two hard colour stops at the same offset.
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
    className={`risk-progress ${thin ? '!h-1.5' : ''}`}
    aria-hidden="true"
    style={riskBarStyle(score)}
  />
)

/** One row of an explorer "Overview" box: label on the left, value on the right. */
const Field = ({ label, children, plain = false }: { label: React.ReactNode; children: React.ReactNode; plain?: boolean }) => (
  <div className="flex min-w-0 flex-col gap-1 border-b border-rule py-3 last:border-b-0 sm:flex-row sm:items-start sm:gap-4">
    <dt className="shrink-0 text-sm text-fg-muted sm:w-48">{label}</dt>
    <dd className={`min-w-0 text-sm text-fg ${plain ? '' : 'mono'}`}>{children}</dd>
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
      <Panel title={t('search.results')} actions={<span>{t('common.searching')}</span>} reveal={false} refreshing>
        <div className="p-5">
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
      <Panel title={t('search.results')} reveal={false}>
        <div className="flex flex-col items-center px-5 py-12 text-center">
          <span className="row-icon mb-4" aria-hidden>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <p className="text-[15px] font-semibold text-fg">{t('search.noResults')}</p>
          <p className="mt-1 max-w-full text-sm text-fg-muted">
            {t('search.noResultsFor')} <span className="mono break-all text-fg">{query}</span>
          </p>
        </div>
      </Panel>
    )
  }

  return (
    <Panel title={t('search.results')} actions={
        <span>
          <span className="mono text-fg">{results.length}</span> {t('search.result', { count: results.length })}{' '}
          {t('search.foundFor')} <span className="mono break-all text-fg">{query}</span>
        </span>
      } reveal={false}>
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
              <article key={index} className="rise rise-0 px-5 py-5">
                <div className="mb-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-[15px] font-semibold text-fg">{t('searchResults.addressStatus')}</h3>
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
                          className="text-fg-muted transition-colors hover:text-accent"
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

                <dl className="rounded-lg border border-edge px-4">
                  <Field label={t('searchResults.balance')}>
                    {formatValue(result.balance_sat)} BTC
                    {bitcoinPrice > 0 && (
                      <span className="ml-2 text-xs text-fg-muted">{formatUSD(result.balance_sat, bitcoinPrice)}</span>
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
                  <div className="mt-4 rounded-lg border border-edge bg-thead p-4">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-fg">{t('searchResults.riskAssessment')}</h4>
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
                            <span className="text-sm text-fg-muted">{t('searchResults.overallRiskScore')}</span>
                            <span className={`mono text-xl ${getRiskScoreColor(result.risk_score)}`}>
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
                                <span className="text-sm text-fg-muted">{t('searchResults.balanceRisk')}</span>
                                <span className={`mono text-sm ${getRiskScoreColor(result.balance_risk_score)}`}>
                                  {result.balance_risk_score.toFixed(2)}/10
                                </span>
                              </div>
                              <RiskBar score={result.balance_risk_score} thin />
                            </div>
                          )}

                          {result.age_risk_score !== undefined && (
                            <div>
                              <div className="mb-2 flex items-baseline justify-between gap-2">
                                <span className="text-sm text-fg-muted">{t('searchResults.ageRisk')}</span>
                                <span className={`mono text-sm ${getRiskScoreColor(result.age_risk_score)}`}>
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
              <article key={index} className="rise rise-0 px-5 py-5">
                <div className="mb-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-[15px] font-semibold text-fg">{t('searchResults.utxoDetails')}</h3>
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
                    <span className="mono text-sm text-fg-muted">{t('searchResults.vout')} {result.vout}</span>
                  </div>
                </div>
                <dl className="rounded-lg border border-edge px-4">
                  <Field label={t('searchResults.address')} plain>
                    <span className="flex min-w-0 items-center gap-1">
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
                    </span>
                  </Field>
                  <Field label={t('searchResults.value')}>
                    {formatValue(result.value_sat)} BTC
                    {bitcoinPrice > 0 && (
                      <span className="ml-2 text-xs text-fg-muted">{formatUSD(result.value_sat, bitcoinPrice)}</span>
                    )}
                  </Field>
                  <Field label={t('searchResults.status')} plain>
                    <Chip variant="flat" size="sm" classNames={chipClassNames(result.spent ? 'danger' : 'success')}>
                      {result.spent ? t('searchResults.spent') : t('searchResults.unspent')}
                    </Chip>
                  </Field>
                  <Field label={t('searchResults.scriptType')}>{result.script_pub_type}</Field>
                  <Field label={t('searchResults.createdBlock')}>{result.created_block.toLocaleString()}</Field>
                  {result.spent && (
                    <>
                      <Field label={t('searchResults.spentByTxid')}>
                          <a
                            href={`https://mempool.space/tx/${result.spent_by_txid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-data"
                          >
                            {result.spent_by_txid?.slice(0, 16)}...
                          </a>
                      </Field>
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
