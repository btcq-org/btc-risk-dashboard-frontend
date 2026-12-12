import { LatestBlocks } from '../components/dashboard/LatestBlocks'
import { useDashboard } from '../hooks/useDashboard'

export const LatestBlocksPage = () => {
  useDashboard() // Initialize dashboard data

  return (
    <main className="explorer-container py-6 md:py-8">
      <LatestBlocks />
    </main>
  )
}

