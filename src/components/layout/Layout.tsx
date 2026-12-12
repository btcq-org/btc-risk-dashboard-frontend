import { useEffect } from 'react'
import { Outlet, useLocation, useMatches } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { RouteHandle } from '../../router'
import { useDashboardStore } from '../../stores/dashboardStore'
import { Header } from './Header'
import Footer from './Footer'

const SITE_NAME = 'QBTC Risk Dashboard'

export const Layout = () => {
  const fetchBitcoinPrice = useDashboardStore((s) => s.fetchBitcoinPrice)
  const fetchMetrics = useDashboardStore((s) => s.fetchMetrics)
  const { pathname } = useLocation()
  const matches = useMatches()
  const { t, i18n } = useTranslation()
  const titleKey = matches
    .map((m) => (m.handle as RouteHandle | undefined)?.titleKey)
    .filter(Boolean)
    .pop()

  // Load BTC price and chain height on first load so the Header shows them on every route
  // (the store skips a request that is already in flight).
  useEffect(() => {
    fetchBitcoinPrice()
    fetchMetrics()
  }, [fetchBitcoinPrice, fetchMetrics])

  // index.html ships a canonical for the home page (for crawlers that don't run JS).
  // Point it at the current route, always on the main domain, so pages served from
  // other hostnames, or from /dashboard (an alias of /), don't count as duplicates.
  useEffect(() => {
    const path = pathname === '/dashboard' ? '/' : pathname.replace(/\/+$/, '') || '/'
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', import.meta.env.VITE_SITE_URL + path)
  }, [pathname])

  // Per-route tab title, e.g. "Latest Blocks · QBTC Risk Dashboard". Follows the UI language.
  useEffect(() => {
    document.title = titleKey ? `${t(titleKey)} · ${SITE_NAME}` : SITE_NAME
  }, [titleKey, t, i18n.language])

  // New route, new page: start at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-page text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <Header />
      {/* Clears the fixed nav pill */}
      <div id="main" className="flex-1 pt-20 md:pt-24">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
