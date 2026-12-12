import { LatestUTXOs } from '../components/dashboard/LatestUTXOs'
import { useDashboard } from '../hooks/useDashboard'

export const LatestUTXOsPage = () => {
  useDashboard() // Initialize dashboard data

  return (
    <main className="explorer-container py-6 md:py-8">
      <LatestUTXOs />
    </main>
  )
}

