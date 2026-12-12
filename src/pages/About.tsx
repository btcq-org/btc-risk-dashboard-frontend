import { useTranslation } from 'react-i18next'

export const About = () => {
  const { t } = useTranslation()

  const featureKeys = ['about.feature1', 'about.feature2', 'about.feature3', 'about.feature4', 'about.feature5']

  return (
    <main className="explorer-container py-6 md:py-8">
      <header className="mb-6 border-b border-edge pb-4">
        <h1 className="rise rise-0 text-4xl font-semibold tracking-tight text-fg md:text-5xl">{t('about.title')}</h1>
      </header>

      <div className="flex flex-col gap-6">
        <section className="panel rise rise-0">
          <p className="px-5 py-5 text-[15px] leading-relaxed text-fg">{t('about.description')}</p>
        </section>

        <section className="panel rise rise-1">
          <header className="panel-head">
            <h2 className="panel-title">{t('about.features')}</h2>
          </header>
          <ol className="m-0 list-none p-0">
            {featureKeys.map((key, i) => (
              <li key={key} className="flex items-center gap-4 border-b border-rule px-5 py-3 last:border-b-0">
                <span className="row-icon mono text-xs" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-sm text-fg">{t(key)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rise rise-2">
          <h2 className="mb-3 text-[15px] font-semibold text-fg">{t('about.technologyStack')}</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="panel">
              <header className="panel-head">
                <h3 className="panel-title">{t('about.frontend')}</h3>
              </header>
              <ul className="m-0 list-none p-0 text-sm text-fg">
                {['React 19', 'TypeScript', 'Tailwind CSS', 'React Router DOM'].map((item) => (
                  <li key={item} className="border-b border-rule px-5 py-2.5 last:border-b-0">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel">
              <header className="panel-head">
                <h3 className="panel-title">{t('about.stateManagement')}</h3>
              </header>
              <ul className="m-0 list-none p-0 text-sm text-fg">
                {['Zustand', 'Custom Hooks', 'Mock API Services'].map((item) => (
                  <li key={item} className="border-b border-rule px-5 py-2.5 last:border-b-0">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
