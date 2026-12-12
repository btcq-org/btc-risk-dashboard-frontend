import { useTranslation } from 'react-i18next'
import { useReveal } from '../hooks/useReveal'

export const About = () => {
  const { t } = useTranslation()
  const features = useReveal<HTMLUListElement>()
  const stack = useReveal()

  const featureKeys = ['about.feature1', 'about.feature2', 'about.feature3', 'about.feature4', 'about.feature5']

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16">
      <header>
        <p className="rise rise-0 label-caps">QBTC · Risk Dashboard</p>
        <h1 className="heading-gradient mt-4 max-w-fit font-display text-4xl leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
          {t('about.title')}
        </h1>
        <p className="rise rise-3 mt-8 max-w-prose-wide text-lg leading-relaxed text-fg-muted md:text-xl">
          {t('about.description')}
        </p>
      </header>

      <section className="mt-20">
        <p className="label-caps">{t('about.features')}</p>
        <ul ref={features.ref} className={`${features.className} mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3`}>
          {featureKeys.map((key, i) => (
            <li key={key} className="flex flex-col">
              <span className="label-caps font-tech text-accent">{String(i + 1).padStart(2, '0')}</span>
              <hr className="section-rule reveal-rule mt-3" />
              <p className="mt-5 text-base leading-relaxed text-fg">{t(key)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20">
        <p className="label-caps">{t('about.technologyStack')}</p>
        <div ref={stack.ref} className={`${stack.className} mt-6 grid grid-cols-1 gap-6 md:grid-cols-2`}>
          <div className="panel lift p-6">
            <h3 className="label-caps">{t('about.frontend')}</h3>
            <ul className="mt-5 space-y-2 font-tech text-sm text-fg">
              <li>React 19</li>
              <li>TypeScript</li>
              <li>Tailwind CSS</li>
              <li>React Router DOM</li>
            </ul>
          </div>
          <div className="panel lift p-6">
            <h3 className="label-caps">{t('about.stateManagement')}</h3>
            <ul className="mt-5 space-y-2 font-tech text-sm text-fg">
              <li>Zustand</li>
              <li>Custom Hooks</li>
              <li>Mock API Services</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  )
}
