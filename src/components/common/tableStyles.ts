// Shared styling for HeroUI tables and status chips, so every table on the
// explorer reads the same. Visual rules live in index.css (.data-table, .bubble-chip).

/** classNames for <Table removeWrapper classNames={dataTableClassNames}>. */
export const dataTableClassNames = {
  base: 'data-table',
  wrapper: 'bg-transparent min-w-full p-0 shadow-none rounded-none',
  table: 'min-w-full',
  thead: '[&>tr]:first:rounded-none [&>tr>th]:first:rounded-none [&>tr>th]:last:rounded-none',
  th: 'h-11 px-4 first:pl-6 last:pr-6 rounded-none !text-fg-muted !font-normal !bg-thead',
  tr: '',
  td: 'py-3.5 px-4 first:pl-6 last:pr-6 text-sm text-fg before:hidden',
  emptyWrapper: 'h-32 text-sm text-fg-muted',
} as const

export type ChipTone = 'danger' | 'warning' | 'success' | 'neutral'

/** classNames for <Chip classNames={chipClassNames(tone)}>. */
export const chipClassNames = (tone: ChipTone) => ({
  base: `bubble-chip bubble-chip-${tone}`,
  content: 'p-0 font-[inherit]',
})

export const riskTone = (level: 'High' | 'Medium' | 'Low' | string): ChipTone =>
  level === 'High' ? 'danger' : level === 'Medium' ? 'warning' : 'success'

/** Mono numeric cell text. */
export const numCell = 'mono text-sm text-fg'
/** Secondary line under a cell value. */
export const subCell = 'mt-0.5 mono text-xs text-fg-muted'
