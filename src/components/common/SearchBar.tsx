import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../services/api'
import type { SearchResponse } from '../../types/dashboard'

type Filter = 'all' | 'address' | 'txid'

interface SearchBarProps {
  onSearch?: (query: string, results: SearchResponse) => void
  /** Fires when a search request starts, so results can show their own loading state. */
  onSearchStart?: (query: string) => void
  placeholder?: string
  /** When true, reduces top margin for use in hero section */
  inHero?: boolean
}

/**
 * Explorer search: a filter menu, the query field and an orange search button
 * in one white box. The filter narrows the hint; the indexer's search endpoint
 * matches addresses and TxIDs either way.
 */
export const SearchBar = ({ onSearch, onSearchStart, placeholder, inHero = false }: SearchBarProps) => {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [isLoading, setIsLoading] = useState(false)

  const hint =
    placeholder ||
    (filter === 'address'
      ? t('search.placeholderAddress')
      : filter === 'txid'
        ? t('search.placeholderTxid')
        : t('search.placeholderAll'))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed || isLoading) return

    setIsLoading(true)
    onSearchStart?.(trimmed)
    try {
      const results = await api.searchAddress(trimmed)
      onSearch?.(trimmed, results)
    } catch (error) {
      console.error('Search failed:', error)
      onSearch?.(trimmed, { results: [] })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`flex w-full max-w-[720px] gap-1.5 rounded-[10px] bg-panel p-1.5 shadow-[0_2px_10px_rgba(17,18,20,0.08)] ${inHero ? '' : 'mt-8 border border-edge'}`}
    >
      <label htmlFor="qbtc-filter" className="sr-only">
        {t('search.filter')}
      </label>
      <select
        id="qbtc-filter"
        value={filter}
        onChange={(e) => setFilter(e.target.value as Filter)}
        className="hidden cursor-pointer rounded-[7px] border-0 bg-sunk px-3 text-sm text-fg outline-none focus-visible:outline-2 focus-visible:outline-[#FFA533] sm:block"
      >
        <option value="all">{t('search.allFilters')}</option>
        <option value="address">{t('search.filterAddress')}</option>
        <option value="txid">{t('search.filterTxid')}</option>
      </select>
      <label htmlFor="qbtc-search" className="sr-only">
        {hint}
      </label>
      <input
        id="qbtc-search"
        type="text"
        inputMode="search"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={hint}
        className="min-w-0 flex-1 border-0 bg-transparent px-2 py-2.5 text-[15px] text-fg outline-none placeholder:text-fg-faint"
      />
      <button
        type="submit"
        disabled={isLoading || !query.trim()}
        aria-label={t('search.button')}
        className="flex min-h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[7px] bg-accent-fill text-black transition-colors duration-150 hover:bg-[#F59A1F] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        )}
      </button>
    </form>
  )
}
