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
    <main className="explorer-container py-10 md:py-16">
      <section className="panel rise rise-0 mx-auto flex max-w-xl flex-col items-center px-6 py-12 text-center">
        <p className="mono text-3xl font-medium text-accent">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-fg md:text-5xl">{t('notFound.title')}</h1>
        <p className="mt-2 text-sm text-fg-muted">{t('notFound.description')}</p>
        <Link to="/" className="btn btn-primary mt-6">
          {t('notFound.backHome')}
        </Link>
      </section>
    </main>
  )
}
