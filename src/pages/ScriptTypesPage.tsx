import { useTranslation } from 'react-i18next'
import { UTXOTypesTable } from '../components/dashboard/UTXOTypesTable'
import { UTXODistributionCharts } from '../components/dashboard/UTXODistributionCharts'
import { useDashboard } from '../hooks/useDashboard'

export const ScriptTypesPage = () => {
  const { t } = useTranslation()
  useDashboard() // Initialize dashboard data

  return (
    <main className="explorer-container py-6 md:py-8">
      <header className="mb-6 border-b border-edge pb-4">
        <h1 className="rise rise-0 text-4xl font-semibold tracking-tight text-fg md:text-5xl">{t('navigation.scriptTypes')}</h1>
        <p className="rise rise-1 mt-3 max-w-[680px] text-lg text-fg-muted">{t('tables.scriptTypesSubtitle')}</p>
      </header>
      <UTXOTypesTable />
      <div className="mt-6">
        <UTXODistributionCharts />
      </div>
    </main>
  )
}
