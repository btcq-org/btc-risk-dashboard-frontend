import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDashboardStore, useResourceState } from '../../stores/dashboardStore'
import { ThemeToggle } from '../common/ThemeToggle'
import { LanguageSwitcher } from '../common/LanguageSwitcher'
import { AnimatedNumber } from '../common/AnimatedNumber'
import { Skeleton } from '../common/LoadingSkeleton'
import { CoinWordmark } from '../brand/CoinWordmark'

const NAV_ITEMS = [
  { to: '/', key: 'navigation.dashboardRisk', match: ['/', '/dashboard'] },
  { to: '/about', key: 'navigation.about', match: ['/about'] },
  { to: '/settings', key: 'navigation.settings', match: ['/settings'] },
] as const

const DOCS_URL = 'https://docs.qbtc.net'

const ArrowUpRight = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden>
    <path d="M204 64v104a12 12 0 0 1-24 0V93L72.49 200.49a12 12 0 0 1-17-17L163 76H88a12 12 0 0 1 0-24h104a12 12 0 0 1 12 12Z" />
  </svg>
)

/** Chain height + BTC price, mono, as a chip. */
const LiveStats = () => {
  const { t } = useTranslation()
  const height = useDashboardStore((s) => s.metrics.currentBitcoinHeight)
  const bitcoinPrice = useDashboardStore((s) => s.bitcoinPrice)
  const heightState = useResourceState('metrics')
  const priceState = useResourceState('price')

  return (
    <span className="chip whitespace-nowrap" title={`${t('header.btcHeight')} / ${t('header.btcPrice')}`}>
      <span className="live-dot animate-pulse-dot" aria-hidden />
      <span className="sr-only">{t('header.btcHeight')}</span>
      {heightState.initial ? (
        <Skeleton className="inline-block h-2.5 w-12 rounded-full" />
      ) : (
        <AnimatedNumber
          value={height}
          formatter={(v) => (v > 0 ? `#${v.toLocaleString()}` : '—')}
          className="text-fg"
          flashOnChange
        />
      )}
      <span aria-hidden>·</span>
      <span className="sr-only">{t('header.btcPrice')}</span>
      {priceState.initial ? (
        <Skeleton className="inline-block h-2.5 w-14 rounded-full" />
      ) : (
        <span className="tnum text-fg">
          {bitcoinPrice > 0 ? `$${Math.round(bitcoinPrice).toLocaleString()}` : '—'}
        </span>
      )}
    </span>
  )
}

export const Header = () => {
  const { t } = useTranslation()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const isActive = (paths: readonly string[]) => paths.includes(location.pathname)

  // Close on navigation; lock page scroll while the overlay is open; Esc closes.
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.documentElement.classList.toggle('nav-locked', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const mq = window.matchMedia('(min-width: 768px)')
    const onWide = () => setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onWide)
      document.documentElement.classList.remove('nav-locked')
    }
  }, [open])

  return (
    <header id="site-nav" className={`fixed inset-x-0 top-0 z-50 px-4 ${open ? 'nav-open' : ''}`}>
      {/* Floating pill */}
      <div className="mx-auto mt-4 flex w-max max-w-full items-center gap-4 rounded-full border border-rule bg-page/60 py-2 pl-4 pr-2 backdrop-blur-3xl md:mt-6 md:gap-6">
        <Link to="/" aria-label="QBTC home" className="shrink-0">
          <CoinWordmark className="h-8 w-auto" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link whitespace-nowrap"
              aria-current={isActive(item.match) ? 'page' : undefined}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <LiveStats />
        </div>

        <div className="flex items-center gap-1">
          <div className="hidden md:block">
            <LanguageSwitcher />
          </div>
          <ThemeToggle />
          <a href={DOCS_URL} className="btn btn-primary btn-sm hidden rounded-full md:inline-flex">
            Docs <ArrowUpRight />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="nav-overlay"
            aria-label={t('navigation.toggleMenu')}
            className="burger relative flex h-10 w-10 items-center justify-center rounded-full border border-rule md:hidden"
          >
            <span className="absolute inset-y-0 left-3 my-auto h-0.5 w-4 rounded-full bg-fg" />
            <span className="absolute inset-y-0 left-3 my-auto h-0.5 w-4 rounded-full bg-fg" />
            <span className="absolute inset-y-0 left-3 my-auto h-0.5 w-4 rounded-full bg-fg" />
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      <nav
        id="nav-overlay"
        aria-label="Menu"
        className="nav-overlay fixed inset-0 -z-10 bg-page/80 backdrop-blur-3xl md:hidden"
      >
        <ul className="flex min-h-full flex-col justify-center gap-5 px-8 pb-10 pt-28">
          {NAV_ITEMS.map((item) => (
            <li key={item.to} className="nav-item">
              <Link
                to={item.to}
                tabIndex={open ? undefined : -1}
                aria-current={isActive(item.match) ? 'page' : undefined}
                className="flex items-center gap-3 text-3xl font-semibold text-fg-muted aria-[current=page]:text-fg"
              >
                {t(item.key)}
                {isActive(item.match) && <span className="live-dot" aria-hidden />}
              </Link>
            </li>
          ))}
          <li className="nav-item">
            <LiveStats />
          </li>
          <li className="nav-item flex items-center justify-between gap-4">
            <span className="label-caps">{t('settings.language')}</span>
            <LanguageSwitcher />
          </li>
          <li className="nav-item">
            <a href={DOCS_URL} tabIndex={open ? undefined : -1} className="btn btn-primary">
              Read the documentation <ArrowUpRight />
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
