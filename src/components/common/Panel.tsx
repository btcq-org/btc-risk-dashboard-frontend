import type { ReactNode, Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { useReveal } from '../../hooks/useReveal'

interface PanelProps {
  title?: ReactNode
  /** Right side of the header (links, buttons, notes). */
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  /** Data is showing and newer data is loading: sweep the top edge. */
  refreshing?: boolean
  /** The first load failed: show an error with a retry. */
  failed?: boolean
  onRetry?: () => void
  /** Fade up on scroll. Off for above-the-fold content. */
  reveal?: boolean
  /** Stagger slot (0–2) for cards revealed side by side. */
  revealIndex?: number
  /** Footer, e.g. a "View all" link with className="panel-cta". */
  footer?: ReactNode
  as?: 'section' | 'div'
}

/**
 * An explorer card: white, ruled, 12px radius, with a 15px title bar.
 * Owns its section's loading UI: the sweeping top bar while refreshing, and an
 * error with a retry when the first load fails. Skeletons go in `children`.
 */
export const Panel = ({
  title,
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

  return (
    <Tag
      ref={reveal ? (revealProps.ref as Ref<HTMLDivElement>) : undefined}
      data-index={revealIndex}
      aria-busy={refreshing || undefined}
      className={`panel flex min-w-0 flex-col ${reveal ? revealProps.className : ''} ${className}`}
    >
      {refreshing && <span className="loading-rule" role="progressbar" aria-label={t('common.loading')} />}
      {(title || actions) && (
        <header className="panel-head">
          {title && <h2 className="panel-title">{title}</h2>}
          {actions && <div className="flex items-center gap-3 text-[13px] text-fg-muted">{actions}</div>}
        </header>
      )}
      <div className={`flex-1 ${bodyClassName}`}>
        {failed ? (
          <div className="flex flex-col items-start gap-3 px-5 py-8">
            <p className="text-sm font-semibold text-danger">{t('common.loadFailed')}</p>
            <p className="text-sm text-fg-muted">{t('common.loadFailedDesc')}</p>
            {onRetry && (
              <button type="button" className="btn btn-ghost" onClick={onRetry}>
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
