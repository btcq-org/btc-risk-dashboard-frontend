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

  const rowClass = 'flex flex-col gap-3 border-b border-rule px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6'

  return (
    <main className="explorer-container py-6 md:py-8">
      <header className="mb-6 border-b border-edge pb-4">
        <h1 className="rise rise-0 text-4xl font-semibold tracking-tight text-fg md:text-5xl">{t('settings.title')}</h1>
      </header>

      <div className="rise rise-0 flex flex-col gap-6">
        <section className="panel">
          <header className="panel-head">
            <h2 className="panel-title">{t('settings.dashboardPreferences')}</h2>
          </header>
          <div>
            <div className={rowClass}>
              <div>
                <label htmlFor="pref-auto-refresh" className="text-sm font-medium text-fg">{t('settings.autoRefreshData')}</label>
                <p className="rise rise-1 mt-3 max-w-[680px] text-lg text-fg-muted">{t('settings.autoRefreshDataDesc')}</p>
              </div>
              <input id="pref-auto-refresh" type="checkbox" className="h-4 w-4 shrink-0 accent-[#FFA533]" defaultChecked />
            </div>

            <div className={rowClass}>
              <div>
                <label htmlFor="pref-risk-indicators" className="text-sm font-medium text-fg">{t('settings.showRiskIndicators')}</label>
                <p className="rise rise-1 mt-3 max-w-[680px] text-lg text-fg-muted">{t('settings.showRiskIndicatorsDesc')}</p>
              </div>
              <input id="pref-risk-indicators" type="checkbox" className="h-4 w-4 shrink-0 accent-[#FFA533]" defaultChecked />
            </div>

            <div className={rowClass}>
              <div>
                <p className="text-sm font-medium text-fg">{t('settings.language')}</p>
                <p className="rise rise-1 mt-3 max-w-[680px] text-lg text-fg-muted">{t('settings.selectLanguage')}</p>
              </div>
              <LanguageSwitcher />
            </div>
          </div>
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2 className="panel-title">{t('settings.apiConfiguration')}</h2>
          </header>
          <div className="px-5 py-5">
            <label htmlFor="api-base-url" className="block text-sm font-medium text-fg">
              {t('settings.apiBaseUrl')}
              <span className="ml-2 font-normal text-fg-muted">{t('settings.apiBaseUrlDesc')}</span>
            </label>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                id="api-base-url"
                type="text"
                value={localApiUrl}
                onChange={(e) => setLocalApiUrl(e.target.value)}
                placeholder="https://api.example.com/"
                className="w-full rounded-lg border border-edge bg-panel px-3 py-2 mono text-sm text-fg outline-none transition-colors duration-150 placeholder:text-fg-faint focus:border-[#FFA533]"
              />
              <button type="button" onClick={handleResetApi} className="btn btn-ghost shrink-0">
                {t('common.reset')}
              </button>
            </div>
            <p className="mt-3 text-xs text-fg-muted">
              {t('settings.current')} <span className="mono text-fg">{apiBaseUrl}</span>
            </p>
          </div>

          <div className="flex items-center gap-4 border-t border-rule bg-thead px-5 py-4 rounded-b-[12px]">
            <button
              type="button"
              onClick={handleSave}
              disabled={saveStatus === 'saving' || !hasChanges}
              className="btn btn-primary"
            >
              {saveStatus === 'saving' ? t('common.saving') : t('settings.saveSettings')}
            </button>
            {saveStatus === 'saved' && (
              <span className="text-sm font-medium text-success" role="status">{t('common.saved')}</span>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
