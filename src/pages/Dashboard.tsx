import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MetricsCards, SearchBar, SearchResults } from '../components'
import { AtRiskCard } from '../components/dashboard/MetricsCards'
import { LatestAddressesPreview } from '../components/dashboard/LatestAddressesPreview'
import { LatestUTXOsPreview } from '../components/dashboard/LatestUTXOsPreview'
import { LatestBlocksPreview } from '../components/dashboard/LatestBlocksPreview'
import { UTXOTypesTable } from '../components/dashboard/UTXOTypesTable'
import { UTXODistributionCharts } from '../components/dashboard/UTXODistributionCharts'
import { useDashboard } from '../hooks/useDashboard'
import type { SearchResponse } from '../types/dashboard'

export const Dashboard = () => {
  const { t } = useTranslation()
  useDashboard() // Initialize dashboard data
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  const handleSearchStart = (query: string) => {
    setSearchQuery(query)
    setIsSearching(true)
    // Bring the results section into view (mostly for mobile, where it's below the fold).
    requestAnimationFrame(() => {
      const el = resultsRef.current
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  }

  const handleSearch = (query: string, results: SearchResponse) => {
    setSearchQuery(query)
    setSearchResults(results)
    setIsSearching(false)
  }

  const showResults = isSearching || searchResults !== null

  return (
    <main>
      {/* Hero: journey layout. Copy + lookup on the left, coin over the at-risk card on the right. */}
      <section className="relative -mt-20 overflow-hidden md:-mt-24">
        <div className="dots absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-16 pt-32 md:grid-cols-12 md:pb-24 md:pt-40">
          <div className="md:col-span-7">
            <p className="rise rise-0 chip chip-accent">
              <span className="live-dot animate-pulse-dot" aria-hidden />
              {t('hero.eyebrow')}
            </p>
            <h1
              className="rise rise-1 heading-gradient mt-6 max-w-[680px] text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl"
            >
              {t('hero.title')}
            </h1>
            <p className="rise rise-2 mt-6 max-w-[680px] text-lg text-fg-muted md:text-xl">
              {t('hero.subtitle')}
            </p>
            <div className="rise rise-3 mt-8 max-w-[680px]">
              <SearchBar onSearch={handleSearch} onSearchStart={handleSearchStart} inHero />
            </div>
          </div>
          <div className="rise rise-4 md:col-span-5">
            <AtRiskCard />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-6 pb-8 md:space-y-8">
        {showResults && (
          <div ref={resultsRef} className="scroll-mt-28">
            <SearchResults
              results={searchResults?.results ?? []}
              isLoading={isSearching}
              query={searchQuery}
            />
          </div>
        )}

        <div className="rise rise-5">
          <MetricsCards />
        </div>

        <UTXODistributionCharts />
        <UTXOTypesTable />

        <LatestAddressesPreview />

        <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-5">
          <div className="min-w-0 lg:col-span-3">
            <LatestUTXOsPreview />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <LatestBlocksPreview />
          </div>
        </div>
      </div>
    </main>
  )
}
