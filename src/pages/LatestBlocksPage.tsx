import { LatestBlocks } from '../components/dashboard/LatestBlocks'
import { useDashboard } from '../hooks/useDashboard'

export const LatestBlocksPage = () => {
  useDashboard() // Initialize dashboard data

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
      <LatestBlocks />
    </main>
  )
}

