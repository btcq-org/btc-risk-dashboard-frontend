// Loading placeholders: flat rounded blocks in the journey's raised surface
// (#272727) with Tailwind's pulse, no shimmer.

interface SkeletonProps {
  className?: string
}

export const Skeleton = ({ className = '' }: SkeletonProps) => (
  <div aria-hidden className={`animate-pulse rounded-md bg-raised ${className}`} />
)

interface LoadingSkeletonProps {
  className?: string
  lines?: number
}

export const LoadingSkeleton = ({ className = '', lines = 1 }: LoadingSkeletonProps) => (
  <div className={className} aria-busy>
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton
        key={index}
        className={`h-4 ${index === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'} ${index > 0 ? 'mt-2' : ''}`}
      />
    ))}
  </div>
)

/** One metric: label, value and sub-line. */
export const MetricSkeleton = ({ large = false }: { large?: boolean }) => (
  <div aria-busy className="space-y-3">
    <Skeleton className={large ? 'h-9 w-48' : 'h-7 w-32'} />
    <Skeleton className="h-3 w-24 opacity-70" />
  </div>
)

export const CardSkeleton = () => (
  <div className="panel p-6" aria-busy>
    <Skeleton className="h-3 w-28" />
    <Skeleton className="mt-4 h-8 w-40" />
    <Skeleton className="mt-3 h-3 w-24 opacity-70" />
  </div>
)

interface TableSkeletonProps {
  rows?: number
  columns?: number
  /** Render without its own panel border (inside an existing Panel). */
  bare?: boolean
}

const CELL_WIDTHS = ['w-32', 'w-20', 'w-24', 'w-16', 'w-28', 'w-14', 'w-20']

export const TableSkeleton = ({ rows = 5, columns = 5, bare = false }: TableSkeletonProps) => {
  const body = (
    <div aria-busy className="overflow-hidden px-4 sm:px-6">
      <div className="flex gap-6 border-b border-rule py-3">
        {Array.from({ length: columns }).map((_, c) => (
          <Skeleton key={c} className="h-2.5 flex-1 opacity-70" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="flex items-center gap-6 border-b border-rule py-4 last:border-b-0"
          style={{ opacity: 1 - r * (0.5 / rows) }}
        >
          {Array.from({ length: columns }).map((_, c) => (
            <div key={c} className="flex-1">
              <Skeleton className={`h-3.5 max-w-full ${CELL_WIDTHS[(c + r) % CELL_WIDTHS.length]}`} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
  return bare ? body : <div className="panel">{body}</div>
}

/** Donut + legend placeholder, sized like the real chart so nothing jumps. */
export const ChartSkeleton = ({ height }: { height: number }) => (
  <div aria-busy className="flex flex-col items-center justify-center" style={{ height }}>
    <div className="relative aspect-square w-[56%] max-w-[280px]">
      <div className="absolute inset-0 animate-pulse rounded-full bg-raised" />
      <div className="absolute inset-[22%] rounded-full bg-panel" />
    </div>
    <div className="mt-10 grid w-full max-w-md grid-cols-2 gap-x-6 gap-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <Skeleton className="h-2.5 w-2.5 rounded-full" />
          <Skeleton className="h-3 flex-1" />
        </div>
      ))}
    </div>
  </div>
)

/** Placeholder for one search result card. */
export const SearchResultsSkeleton = () => (
  <div aria-busy className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-20" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-2.5 w-20 opacity-70" />
          <Skeleton className="h-4 w-28" />
        </div>
      ))}
    </div>
    <Skeleton className="h-2 w-full" />
  </div>
)
