import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  getEffectiveTheme: () => 'light' | 'dark'
  toggleTheme: () => void
}

const darkQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

// Helper function to get system default theme
const getSystemDefaultTheme = (): 'light' | 'dark' => (darkQuery?.matches ? 'dark' : 'light')

// Page background per theme. Keep in sync with index.css and index.html.
const THEME_COLORS = { light: '#FFFFFF', dark: '#000000' } as const

// Sets data-theme and points the browser bar colour at the chosen theme.
// 'system' resolves to the OS preference, so the CSS tokens, Tailwind's dark:
// variant and HeroUI (all keyed on data-theme) follow it too.
const applyTheme = (theme: Theme) => {
  const resolved = theme === 'system' ? getSystemDefaultTheme() : theme
  document.documentElement.setAttribute('data-theme', resolved)
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const scheme = meta.media.includes('dark') ? 'dark' : 'light'
    meta.content = THEME_COLORS[theme === 'system' ? scheme : theme]
  })
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      // The journey site is dark; start there unless the user picks otherwise.
      theme: 'dark',
      setTheme: (theme) => {
        set({ theme })
        applyTheme(theme)
      },
      getEffectiveTheme: () => {
        const { theme } = get()
        if (theme === 'system') {
          return getSystemDefaultTheme()
        }
        return theme
      },
      toggleTheme: () => {
        const { getEffectiveTheme } = get()
        const currentEffectiveTheme = getEffectiveTheme()
        const newTheme = currentEffectiveTheme === 'light' ? 'dark' : 'light'
        get().setTheme(newTheme)
      }
    }),
    {
      name: 'theme-storage',
      onRehydrateStorage: () => (state) => {
        applyTheme(state ? state.theme : 'dark')
      }
    }
  )
)

// Follow OS changes while the user is on 'system'.
darkQuery?.addEventListener('change', () => {
  if (useThemeStore.getState().theme === 'system') {
    applyTheme('system')
    // Nudge subscribers (charts read getEffectiveTheme) to re-render.
    useThemeStore.setState({ theme: 'system' })
  }
})
