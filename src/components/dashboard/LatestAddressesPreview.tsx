import { Link } from 'react-router-dom'
import { Chip } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { Panel } from '../common/Panel'
import { calculateUTXORiskLevel } from '../../utils/riskLevel'
import { CopyButton } from '../common/CopyButton'
import { chipClassNames, riskTone } from '../common/tableStyles'
import { RowSkeleton } from './LatestBlocksPreview'

const shortAddress = (address: string) =>
  !address ? '' : address.length <= 24 ? address : `${address.slice(0, 12)}…${address.slice(-10)}`

const WalletIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2" />
    <path d="M3 9h18M16 14h2" />
  </svg>
)

export const LatestAddressesPreview = () => {
  const { t } = useTranslation()
  const latestAddresses = useDashboardStore((s) => s.latestAddresses)
  const fetchLatestAddresses = useDashboardStore((s) => s.fetchLatestAddresses)
  const { initial, refreshing, failed } = useResourceState('addresses')

  const rows = latestAddresses.slice(0, 6).map((address) => ({
    ...address,
    riskLevel: calculateUTXORiskLevel(address.script_pub_type, address.reused || false),
  }))

  const riskLabel = (level: string) =>
    level === 'High' ? t('searchResults.highRisk') : level === 'Medium' ? t('searchResults.mediumRisk') : t('searchResults.lowRisk')

  return (
    <Panel
      title={t('latest.latestExposedAddresses')}
      revealIndex={1}
      refreshing={refreshing}
      failed={failed}
      onRetry={fetchLatestAddresses}
      className="h-full"
      footer={<Link to="/addresses" className="panel-cta">{t('latest.viewAllAddresses')} →</Link>}
    >
      <ul className="m-0 list-none p-0">
        {initial
          ? Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
          : rows.length === 0
            ? <li className="px-5 py-10 text-center text-sm text-fg-muted">{t('tables.noAddressesFound')}</li>
            : rows.map((a, i) => (
              <li key={`${a.address}-${i}`} className="flex items-center gap-3.5 border-b border-rule px-5 py-3 transition-colors duration-150 last:border-b-0 hover:bg-[#FBFBFC]">
                <span className={`row-icon ${a.riskLevel === 'High' ? '!bg-danger-soft !text-danger' : '!bg-accent-soft !text-accent'}`}><WalletIcon /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <a
                      href={`https://mempool.space/address/${a.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-data truncate text-sm"
                      title={a.address}
                    >
                      {shortAddress(a.address)}
                    </a>
                    <CopyButton text={a.address} />
                  </div>
                  <p className="m-0 mt-0.5 text-xs text-fg-muted">
                    {t('searchResults.createdBlock')} <span className="mono">{a.created_block}</span>
                    {' · '}
                    <span className={a.reused ? 'text-reuse' : 'text-success'}>
                      {a.reused ? t('searchResults.reused') : t('searchResults.notReused')}
                    </span>
                    {' · '}
                    <span className="mono">{(a.balance_sat / 100_000_000).toFixed(8)} BTC</span>
                  </p>
                </div>
                <Chip variant="flat" size="sm" classNames={chipClassNames(riskTone(a.riskLevel))}>
                  {riskLabel(a.riskLevel)} · {a.script_pub_type}
                </Chip>
              </li>
            ))}
      </ul>
    </Panel>
  )
}
