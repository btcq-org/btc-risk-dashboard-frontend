import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsStore } from '../stores/settingsStore'
import { LanguageSwitcher } from '../components/common/LanguageSwitcher'

export const Settings = () => {
  const { t } = useTranslation()
  const { apiBaseUrl, setApiBaseUrl, resetApiBaseUrl } = useSettingsStore()
  const [localApiUrl, setLocalApiUrl] = useState(apiBaseUrl)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  // Sync local state with store when the URL changes
  useEffect(() => {
    setLocalApiUrl(apiBaseUrl)
  }, [apiBaseUrl])

  const hasChanges = localApiUrl !== apiBaseUrl

  const handleSave = () => {
    setSaveStatus('saving')
    setApiBaseUrl(localApiUrl)
    setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    }, 300)
  }

  const handleResetApi = () => {
    resetApiBaseUrl()
  }

  const rowClass = 'flex flex-col gap-3 border-b border-rule py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6'

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16">
      <header>
        <p className="rise rise-0 label-caps">QBTC · Risk Dashboard</p>
        <h1 className="heading-gradient mt-4 max-w-fit font-display text-4xl leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
          {t('settings.title')}
        </h1>
      </header>

      <div className="rise rise-3 mt-12 space-y-8">
        <section className="panel p-6 md:p-8">
          <h2 className="font-display text-2xl leading-tight text-fg">{t('settings.dashboardPreferences')}</h2>
          <hr className="section-rule mt-4" />
          <div>
            <div className={rowClass}>
              <div>
                <label htmlFor="pref-auto-refresh" className="text-sm font-medium text-fg">{t('settings.autoRefreshData')}</label>
                <p className="mt-1 text-sm text-fg-muted">{t('settings.autoRefreshDataDesc')}</p>
              </div>
              <input id="pref-auto-refresh" type="checkbox" className="h-4 w-4 shrink-0 accent-[#FFA533]" defaultChecked />
            </div>

            <div className={rowClass}>
              <div>
                <label htmlFor="pref-risk-indicators" className="text-sm font-medium text-fg">{t('settings.showRiskIndicators')}</label>
                <p className="mt-1 text-sm text-fg-muted">{t('settings.showRiskIndicatorsDesc')}</p>
              </div>
              <input id="pref-risk-indicators" type="checkbox" className="h-4 w-4 shrink-0 accent-[#FFA533]" defaultChecked />
            </div>

            <div className={rowClass}>
              <div>
                <p className="text-sm font-medium text-fg">{t('settings.language')}</p>
                <p className="mt-1 text-sm text-fg-muted">{t('settings.selectLanguage')}</p>
              </div>
              <LanguageSwitcher />
            </div>
          </div>
        </section>

        <section className="panel p-6 md:p-8">
          <h2 className="font-display text-2xl leading-tight text-fg">{t('settings.apiConfiguration')}</h2>
          <hr className="section-rule mt-4" />
          <div className="mt-6">
            <label htmlFor="api-base-url" className="label-caps block">
              {t('settings.apiBaseUrl')}
              <span className="ml-2 normal-case tracking-normal text-fg-faint">{t('settings.apiBaseUrlDesc')}</span>
            </label>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                id="api-base-url"
                type="text"
                value={localApiUrl}
                onChange={(e) => setLocalApiUrl(e.target.value)}
                placeholder="https://api.example.com/"
                className="w-full border border-rule bg-page px-3 py-2.5 font-tech text-sm text-fg outline-none transition-colors duration-[260ms] ease-out placeholder:text-fg-faint focus:border-fg"
              />
              <button type="button" onClick={handleResetApi} className="btn btn-ghost btn-sm shrink-0">
                {t('common.reset')}
              </button>
            </div>
            <p className="mt-3 text-xs text-fg-muted">
              {t('settings.current')} <span className="font-tech text-fg">{apiBaseUrl}</span>
            </p>
          </div>

          <div className="mt-8 flex items-center gap-4 border-t border-rule pt-6">
            <button
              type="button"
              onClick={handleSave}
              disabled={saveStatus === 'saving' || !hasChanges}
              className="btn btn-primary"
            >
              {saveStatus === 'saving' ? t('common.saving') : t('settings.saveSettings')}
            </button>
            {saveStatus === 'saved' && (
              <span className="label-caps text-success" role="status">{t('common.saved')}</span>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
