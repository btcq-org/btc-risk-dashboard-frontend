import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { AnimatedNumber } from '../common/AnimatedNumber'
import { Skeleton } from '../common/LoadingSkeleton'
import { CoinWordmark } from '../brand/CoinWordmark'

const NAV_ITEMS = [
  { to: '/', key: 'navigation.home', match: ['/', '/dashboard'] },
  { to: '/blocks', key: 'navigation.blocks', match: ['/blocks'] },
  { to: '/utxos', key: 'navigation.utxos', match: ['/utxos'] },
  { to: '/addresses', key: 'navigation.addresses', match: ['/addresses'] },
  { to: '/script-types', key: 'navigation.scriptTypes', match: ['/script-types'] },
  { to: '/about', key: 'navigation.about', match: ['/about'] },
] as const

/** BTC price and chain height, mono, at the right of the header. */
const LiveStats = () => {
  const height = useDashboardStore((s) => s.metrics.currentBitcoinHeight)
  const bitcoinPrice = useDashboardStore((s) => s.bitcoinPrice)
  const heightState = useResourceState('metrics')
  const priceState = useResourceState('price')

  return (
    <div className="mono flex items-center gap-4 text-xs text-fg-muted">
      <span className="flex items-center gap-1.5">
        BTC{' '}
        {priceState.initial ? (
          <Skeleton className="inline-block h-3 w-14" />
        ) : (
          <b className="font-medium text-fg">{bitcoinPrice > 0 ? `$${Math.round(bitcoinPrice).toLocaleString()}` : '—'}</b>
        )}
      </span>
      <span className="flex items-center gap-1.5">
        Block{' '}
        {heightState.initial ? (
          <Skeleton className="inline-block h-3 w-14" />
        ) : (
          <AnimatedNumber
            value={height}
            formatter={(v) => (v > 0 ? v.toLocaleString() : '—')}
            className="font-medium text-fg"
            flashOnChange
          />
        )}
      </span>
    </div>
  )
}

export const Header = () => {
  const { t } = useTranslation()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const isActive = (paths: readonly string[]) => paths.includes(location.pathname)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-50 border-b border-edge bg-page/60 backdrop-blur-3xl">
      <div className="explorer-container flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link to="/" aria-label="QBTC Risk Explorer home" className="flex items-center gap-2.5">
          <CoinWordmark variant="white" className="h-8 w-auto" />
          <span className="border-l border-edge pl-2.5 text-sm text-fg-muted">{t('navigation.riskExplorer')}</span>
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 flex-wrap gap-[22px] lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} className="nav-link" aria-current={isActive(item.match) ? 'page' : undefined}>
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden sm:block">
          <LiveStats />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={t('navigation.toggleMenu')}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-edge text-fg transition-colors duration-300 hover:bg-sunk sm:ml-0 lg:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      <div id="mobile-nav" className={`collapsible lg:hidden ${open ? 'is-open' : ''}`}>
        <div>
          <nav aria-label="Primary" className="explorer-container flex flex-col border-t border-rule pb-3 pt-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                tabIndex={open ? undefined : -1}
                aria-current={isActive(item.match) ? 'page' : undefined}
                className="nav-link border-b border-rule py-3 last:border-b-0"
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="pt-3 sm:hidden">
              <LiveStats />
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
