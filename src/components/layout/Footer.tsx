import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CoinWordmark } from '../brand/CoinWordmark'
import { LanguageSwitcher } from '../common/LanguageSwitcher'

const EXTERNAL = { target: '_blank', rel: 'noreferrer noopener' } as const

// Same destinations as the qbtc.net footer.
const cols = [
  { h: 'Read', l: [
    { t: 'Articles', h: 'https://qbtc.net/articles/' },
    { t: 'Research', h: 'https://qbtc.net/research/' },
    { t: 'For institutions', h: 'https://qbtc.net/institutions/' },
  ]},
  { h: 'Protocol', l: [
    { t: 'Documentation', h: 'https://docs.qbtc.net' },
    { t: 'Specification', h: 'https://docs.qbtc.net/research/protocol-spec' },
    { t: 'Roadmap', h: 'https://docs.qbtc.net/learn/roadmap' },
  ]},
  { h: 'Tools', l: [
    { t: 'Website', h: 'https://qbtc.net' },
    { t: 'Block explorer', h: 'https://explorer.qbtc.net' },
    { t: 'GitHub', h: 'https://github.com/btcq-org' },
  ]},
  { h: 'Community', l: [
    { t: 'X', h: 'https://x.com/qbtc_net' },
    { t: 'Discord', h: 'https://discord.gg/anMfAjtCPZ' },
  ]},
]

const linkClass = 'text-sm text-fg-muted transition-colors duration-150 hover:text-accent'

const Footer: React.FC = () => {
  const { t } = useTranslation()
  const [rpcHealth, setRpcHealth] = useState<'checking' | 'healthy' | 'unhealthy'>('checking')
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const checkRpcHealth = async () => {
    try {
      setRpcHealth('checking')
      // Simulate API call to health endpoint
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Simulate random health status (90% healthy)
      const isHealthy = Math.random() > 0.1
      setRpcHealth(isHealthy ? 'healthy' : 'unhealthy')
      setLastChecked(new Date())
    } catch {
      setRpcHealth('unhealthy')
      setLastChecked(new Date())
    }
  }

  useEffect(() => {
    checkRpcHealth()
    // Check health every 30 seconds
    const interval = setInterval(checkRpcHealth, 30000)
    return () => clearInterval(interval)
  }, [])

  const status = {
    checking: { text: 'Checking...', dot: 'bg-accent-fill animate-pulse-dot', tone: 'text-fg-muted' },
    healthy: { text: 'RPC Healthy', dot: 'bg-success', tone: 'text-success' },
    unhealthy: { text: 'RPC Unhealthy', dot: 'bg-danger', tone: 'text-danger' },
  }[rpcHealth]

  return (
    <footer className="mt-12 border-t border-edge bg-panel">
      <div className="explorer-container grid grid-cols-2 gap-x-8 gap-y-10 py-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.6fr)_repeat(5,minmax(0,1fr))]">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <CoinWordmark variant="ink" className="h-8 w-auto" />
          <p className="mt-3 max-w-xs text-sm text-fg-muted">{t('footer.tagline')}</p>
        </div>

        {cols.map((c) => (
          <nav key={c.h} aria-label={c.h}>
            <p className="text-sm font-semibold text-fg">{c.h}</p>
            <ul className="mt-3 space-y-2">
              {c.l.map((x) => (
                <li key={x.t}>
                  <a href={x.h} {...EXTERNAL} className={linkClass}>{x.t}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <p className="text-sm font-semibold text-fg">{t('footer.preferences')}</p>
          <ul className="mt-3 space-y-2">
            <li><Link to="/settings" className={linkClass}>{t('navigation.settings')}</Link></li>
            <li><LanguageSwitcher /></li>
            <li className={`flex items-center gap-2 pt-1 text-sm ${status.tone}`}>
              <span className={`live-dot ${status.dot}`} aria-hidden />
              <button
                type="button"
                onClick={checkRpcHealth}
                disabled={rpcHealth === 'checking'}
                title={lastChecked ? `Last checked: ${lastChecked.toLocaleTimeString()}` : undefined}
                className="cursor-pointer disabled:cursor-default"
              >
                {status.text}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-edge">
        <div className="explorer-container flex flex-col gap-2 py-5 text-[13px] text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© 2026 QBTC Explorer</span>
            <a href="#" className={linkClass}>Terms of Service</a>
            <a href="#" className={linkClass}>Privacy Policy</a>
            <span className="mono text-xs">v0.0.1</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{t('footer.dataSource')}</span>
            <a href="#top" className={linkClass} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
              {t('footer.backToTop')} ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
