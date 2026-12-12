import React, { useState, useEffect } from 'react'
import { CoinWordmark } from '../brand/CoinWordmark'

const EXTERNAL = { target: '_blank', rel: 'noreferrer noopener' } as const

// Same destinations as the qbtc.net footer (website-landing/src/components/Footer.astro).
// Same columns and destinations as the qbtc.net journey footer
// (website-landing/src/components/journey/Footer.astro).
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

const linkClass = 'text-sm text-fg-muted transition-colors duration-300 ease-out hover:text-fg'

const Footer: React.FC = () => {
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

  const getHealthStatus = () => {
    switch (rpcHealth) {
      case 'checking':
        return { text: 'Checking...', dot: 'bg-accent-fill animate-pulse-dot', tone: 'text-accent' }
      case 'healthy':
        return { text: 'RPC Healthy', dot: 'bg-success', tone: 'text-success' }
      case 'unhealthy':
        return { text: 'RPC Unhealthy', dot: 'bg-danger', tone: 'text-danger' }
    }
  }

  const healthStatus = getHealthStatus()

  return (
    <footer className="mt-24 border-t border-rule bg-page">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-12 px-6 py-16 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.6fr)_repeat(5,minmax(0,1fr))]">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <CoinWordmark className="h-10 w-auto" />
          <p className="mt-4 max-w-sm text-sm text-fg-muted">
            Advanced Bitcoin blockchain analysis and risk assessment platform.
          </p>
        </div>

        {cols.map((c) => (
          <nav key={c.h} aria-label={c.h}>
            <p className="label-caps">{c.h}</p>
            <ul className="mt-4 space-y-3">
              {c.l.map((x) => (
                <li key={x.t}>
                  <a href={x.h} {...EXTERNAL} className={linkClass}>{x.t}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <p className="label-caps whitespace-nowrap">System status</p>
          <div className="mt-4 space-y-3">
            <p className={`flex items-center gap-2 text-sm ${healthStatus.tone}`}>
              <span className={`live-dot ${healthStatus.dot}`} aria-hidden />
              {healthStatus.text}
            </p>
            {lastChecked && (
              <p className="mono text-xs text-fg-muted">Last checked: {lastChecked.toLocaleTimeString()}</p>
            )}
            <button
              type="button"
              onClick={checkRpcHealth}
              disabled={rpcHealth === 'checking'}
              className="link-editorial cursor-pointer text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              {rpcHealth === 'checking' ? 'Checking...' : 'Refresh Status'}
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-rule py-6">
        <div className="mono mx-auto flex max-w-7xl flex-col gap-3 px-6 text-xs text-fg-muted md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p>© 2026 QBTC Explorer. All rights reserved.</p>
            <nav className="flex flex-wrap gap-x-6 gap-y-2">
              <a href="#" className="transition-colors duration-300 ease-out hover:text-fg">Terms of Service</a>
              <a href="#" className="transition-colors duration-300 ease-out hover:text-fg">Privacy Policy</a>
            </nav>
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Version 0.0.1</span>
            <span>
              Powered by <span className="text-accent">Bitcoin</span> / <span className="text-fg">QBTC</span>
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
