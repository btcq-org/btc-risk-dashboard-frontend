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
        <h1 className="text-xl font-semibold text-fg">{t('navigation.scriptTypes')}</h1>
        <p className="mt-1 text-sm text-fg-muted">{t('tables.scriptTypesSubtitle')}</p>
      </header>
      <UTXOTypesTable />
      <div className="mt-6">
        <UTXODistributionCharts />
      </div>
    </main>
  )
}
