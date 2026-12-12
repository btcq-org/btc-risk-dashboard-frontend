import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// The SPA fallback answers unknown URLs with HTTP 200, so tell crawlers not to
// index this page (otherwise it's a "soft 404").
const useNoIndex = () => {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])
}

export const NotFound = () => {
  const { t } = useTranslation()
  useNoIndex()

  return (
    <main className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 md:py-32">
      <p className="rise rise-0 label-caps text-accent">404</p>
      <h1 className="heading-gradient mx-auto mt-4 max-w-fit font-display text-5xl leading-[1.05] tracking-tight">{t('notFound.title')}</h1>
      <p className="rise rise-3 mx-auto mt-8 max-w-prose-narrow text-lg leading-relaxed text-fg-muted">
        {t('notFound.description')}
      </p>
      <div className="rise rise-4">
        <Link to="/" className="btn btn-primary mt-10">
          {t('notFound.backHome')}
        </Link>
      </div>
    </main>
  )
}
