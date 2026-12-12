import type { ReactNode, Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { useReveal } from '../../hooks/useReveal'

interface PanelProps {
  title?: ReactNode
  eyebrow?: ReactNode
  /** Right side of the header (links, buttons). */
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  /** Data is showing and newer data is loading: sweep the top rule. */
  refreshing?: boolean
  /** The first load failed: show an error with a retry. */
  failed?: boolean
  onRetry?: () => void
  /** Scroll-reveal on entry. Off for above-the-fold content. */
  reveal?: boolean
  /** Stagger slot (0–2) for panels revealed side by side. */
  revealIndex?: number
  /** Extra footer, e.g. a "View all" link. */
  footer?: ReactNode
  as?: 'section' | 'div'
}

/**
 * A journey-style card: mono label, semibold title, rule. Owns its section's
 * loading UI (skeleton, "Updating" chip + sweeping bar, error with retry).
 */
export const Panel = ({
  title,
  eyebrow,
  actions,
  children,
  className = '',
  bodyClassName = '',
  refreshing = false,
  failed = false,
  onRetry,
  reveal = true,
  revealIndex = 0,
  footer,
  as: Tag = 'section',
}: PanelProps) => {
  const { t } = useTranslation()
  const revealProps = useReveal<HTMLDivElement>()
  const hasHeader = Boolean(title || eyebrow || actions)

  return (
    <Tag
      ref={reveal ? (revealProps.ref as Ref<HTMLDivElement>) : undefined}
      data-index={revealIndex}
      aria-busy={refreshing || undefined}
      className={`panel flex flex-col ${reveal ? revealProps.className : ''} ${className}`}
    >
      {refreshing && <span className="loading-rule" role="progressbar" aria-label={t('common.loading')} />}
      {hasHeader && (
        <header className="px-4 pt-6 sm:px-6">
          <div className="flex items-end justify-between gap-4 border-b border-rule pb-4">
            <div className="min-w-0">
              {eyebrow && <p className="label-caps">{eyebrow}</p>}
              {title && (
                <h2 className={`font-display text-xl leading-tight text-fg md:text-2xl ${eyebrow ? 'mt-2' : ''}`}>
                  {title}
                </h2>
              )}
            </div>
            {(actions || refreshing) && (
              <div className="flex shrink-0 items-center gap-2 pb-0.5">
                {refreshing && (
                  <span className="chip chip-accent">
                    <span className="live-dot animate-pulse-dot" aria-hidden />
                    {t('common.updating')}
                  </span>
                )}
                {actions}
              </div>
            )}
          </div>
        </header>
      )}
      <div className={`flex-1 ${bodyClassName}`}>
        {failed ? (
          <div className="flex flex-col items-start gap-4 px-4 py-10 sm:px-6">
            <p className="label-caps text-danger">{t('common.loadFailed')}</p>
            <p className="text-sm text-fg-muted">{t('common.loadFailedDesc')}</p>
            {onRetry && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
                {t('common.retry')}
              </button>
            )}
          </div>
        ) : (
          children
        )}
      </div>
      {footer}
    </Tag>
  )
}
