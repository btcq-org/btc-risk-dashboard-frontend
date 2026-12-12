import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../services/api'
import type { SearchResponse } from '../../types/dashboard'

interface SearchBarProps {
  onSearch?: (query: string, results: SearchResponse) => void
  /** Fires when a search request starts, so results can show their own loading state. */
  onSearchStart?: (query: string) => void
  placeholder?: string
  /** When true, reduces top margin for use in hero section */
  inHero?: boolean
}

export const SearchBar = ({
  onSearch,
  onSearchStart,
  placeholder,
  inHero = false
}: SearchBarProps) => {
  const { t } = useTranslation()
  const defaultPlaceholder = placeholder || t('dashboard.searchPlaceholder')
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)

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
    <div className={`w-full ${inHero ? 'mt-0' : 'mt-8'}`}>
      <form onSubmit={handleSubmit} role="search">
        <label htmlFor="qbtc-search" className="label-caps">
          {t('search.eyebrow')}
        </label>
        <div className="group relative mt-3 flex items-stretch rounded-xl border border-rule bg-panel transition-[border-color,box-shadow] duration-300 ease-out hover:border-fg-faint focus-within:border-[#FFA533]/60 focus-within:shadow-[0_0_0_4px_rgba(255,165,51,0.12)]">
          <svg
            className="pointer-events-none ml-4 h-4 w-4 shrink-0 self-center text-fg-faint"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden
          >
            <path d="M17.5 17.5L13.88 13.88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            <path
              d="M9.17 15.83a6.67 6.67 0 1 0 0-13.33 6.67 6.67 0 0 0 0 13.33Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <input
            id="qbtc-search"
            type="text"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={defaultPlaceholder}
            className="min-w-0 flex-1 bg-transparent px-3 py-3.5 font-tech text-sm text-fg outline-none placeholder:font-sans placeholder:text-fg-muted focus-visible:outline-none md:text-[0.9375rem]"
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="btn btn-primary m-1.5 shrink-0 px-4 py-0 sm:px-5"
            aria-label={t('search.button')}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                <span className="hidden sm:inline">{t('common.searching')}</span>
              </span>
            ) : (
              <>
                <span className="hidden sm:inline">{t('search.button')}</span>
                <svg aria-hidden className="h-[18px] w-[18px]" viewBox="0 0 256 256" fill="currentColor"><path d="m224.49 136.49-72 72a12 12 0 0 1-17-17L187 140H40a12 12 0 0 1 0-24h147l-51.49-51.52a12 12 0 0 1 17-17l72 72a12 12 0 0 1-.02 17.01Z" /></svg>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
