import { LatestAddresses } from '../components/dashboard/LatestAddresses'
import { useDashboard } from '../hooks/useDashboard'

export const LatestAddressesPage = () => {
  useDashboard() // Initialize dashboard data

  return (
    <main className="explorer-container py-6 md:py-8">
      <LatestAddresses />
    </main>
  )
}

