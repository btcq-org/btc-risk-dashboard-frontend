import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MetricsCards, SearchBar, SearchResults } from '../components'
import { LatestAddressesPreview } from '../components/dashboard/LatestAddressesPreview'
import { LatestUTXOsPreview } from '../components/dashboard/LatestUTXOsPreview'
import { LatestBlocksPreview } from '../components/dashboard/LatestBlocksPreview'
import { UTXOTypesTable } from '../components/dashboard/UTXOTypesTable'
import { useDashboard } from '../hooks/useDashboard'
import type { SearchResponse } from '../types/dashboard'
import heroBackground from '../assets/hero-background.webp'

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
    // Bring the results into view when they'd open below the fold.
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
      {/* Hero: the dashboard's original background image behind the title and search */}
      <section
        className="bg-[#FFB000] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBackground})` }}
      >
        <div className="explorer-container pb-24 pt-10">
          <h1 className="rise rise-0 m-0 text-[26px] font-semibold tracking-[-0.01em] text-ink">{t('hero.title')}</h1>
          <div className="rise rise-1 mt-[18px]">
            <SearchBar onSearch={handleSearch} onSearchStart={handleSearchStart} inHero />
          </div>
          <p className="rise rise-2 m-0 mt-3 text-[13px] text-ink/80">{t('hero.subtitle')}</p>
        </div>
      </section>

      <div className="explorer-container -mt-16 flex flex-col gap-6">
        <div className="rise rise-3">
          <MetricsCards />
        </div>

        {showResults && (
          <div ref={resultsRef} className="scroll-mt-6">
            <SearchResults results={searchResults?.results ?? []} isLoading={isSearching} query={searchQuery} />
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <LatestBlocksPreview />
          <LatestAddressesPreview />
        </div>

        <LatestUTXOsPreview />

        <UTXOTypesTable showDetailsLink />
      </div>
    </main>
  )
}
