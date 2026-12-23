import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import packageApi from '../../api/package.api.js'
import walletApi from '../../api/wallet.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import PackageBanner from '../../components/packages/PackageBanner.jsx'
import CurrentPackageCard from '../../components/packages/CurrentPackageCard.jsx'
import UpgradeNotice from '../../components/packages/UpgradeNotice.jsx'
import UpgradePackageCard from '../../components/packages/UpgradePackageCard.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'

export default function Packages() {
  const queryClient = useQueryClient()
  const packagesQ = useQuery({ queryKey: ['packages'], queryFn: packageApi.list })
  const walletQ = useQuery({ queryKey: ['wallet'], queryFn: walletApi.get })
  const requestQueries = useQueries({
    queries: (packagesQ.data || []).map((pkg) => ({
      queryKey: ['payment-requests', pkg.id],
      queryFn: () => packageApi.getPaymentRequests(pkg.id),
      enabled: Boolean(packagesQ.data),
    })),
  })

  const requestsLoading = requestQueries.some((query) => query.isLoading)
  const requestsError = requestQueries.find((query) => query.isError)
  const allRequests = requestQueries.flatMap((query) => query.data || [])
  const pendingRequests = allRequests.filter((request) => request.status === 'pending')
  const currentPackage = walletQ.data?.activePackage
  const upgradeDaysLeft = walletQ.data?.upgradeDaysLeft
  const availablePackages = (packagesQ.data || []).filter((pkg) => !currentPackage || pkg.investment > currentPackage.investment)
  const upgradeClosed = upgradeDaysLeft === 0
  const loading = packagesQ.isLoading || walletQ.isLoading || requestsLoading
  const error = packagesQ.error || walletQ.error || requestsError?.error

  const getRequestId = (r) => r.packageId || r.requestedPackage?.id

  return (
    <div className="mx-auto max-w-[900px] space-y-4">
      <PackageBanner />
      <QueryState isLoading={loading} isError={Boolean(error)} error={error} isEmpty={false} skeletonCount={4}>
        <CurrentPackageCard pkg={currentPackage} packages={packagesQ.data || []} />
        <UpgradeNotice daysLeft={upgradeDaysLeft} />
        {pendingRequests.length > 0 && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-warning-200 bg-warning-50 p-4">
            <div className="flex items-center gap-2">
              <Clock size={18} className="shrink-0 text-warning-600" />
              <p className="text-sm font-semibold text-warning-700">
                Your {pendingRequests[0].requestedPackage?.name || pendingRequests[0].packageName || 'package'} request is under review.
              </p>
            </div>
            <Link to={`/request-status/package/${pendingRequests[0].id}`} className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-warning-700 transition hover:bg-warning-100">
              View status
            </Link>
          </div>
        )}
        <section>
          <h2 className="font-heading text-2xl font-bold leading-tight text-primary-900">
            {currentPackage ? 'Upgrade to a Higher Package' : 'Choose a Package'}
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            {currentPackage ? 'Choose a package below to upgrade and get more benefits.' : 'Choose a package below to start earning more benefits.'}
          </p>
        </section>
        {availablePackages.length === 0 ? (
          <EmptyState title="You're on the highest package" description="There are no higher packages available right now." />
        ) : (
          <div className="space-y-3">
            {availablePackages.map((pkg) => (
              <UpgradePackageCard
                key={pkg.id}
                pkg={pkg}
                upgradeClosed={upgradeClosed}
                pending={pendingRequests.some((request) => String(getRequestId(request)) === String(pkg.id))}
                hasPendingRequest={pendingRequests.length > 0}
              />
            ))}
          </div>
        )}
        <p className="text-center text-xs text-neutral-500">Earnings shown are approximate and depend on completed and approved tasks.</p>
      </QueryState>
      {import.meta.env.DEV && <DevResetButton onDone={() => queryClient.invalidateQueries()} />}
    </div>
  )
}

function DevResetButton({ onDone }) {
  const handleReset = async () => {
    const { resetMockSession } = await import('../../api/devReset.js')
    await resetMockSession()
    onDone()
  }
  return (
    <button type="button" onClick={handleReset} className="mx-auto block text-xs text-neutral-400 underline hover:text-neutral-600">
      Reset mock requests (dev)
    </button>
  )
}
