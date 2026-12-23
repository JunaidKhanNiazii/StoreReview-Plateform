import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth.js'
import walletApi from '../../api/wallet.api.js'
import userApi from '../../api/user.api.js'
import HeroCard from '../../components/dashboard/HeroCard.jsx'
import QuickGrid from '../../components/dashboard/QuickGrid.jsx'
import PackageUpgradeCard from '../../components/dashboard/PackageUpgradeCard.jsx'
import QueryState from '../../components/common/QueryState.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'

export default function Dashboard() {
  const { user } = useAuth()

  const walletQ = useQuery({ queryKey: ['wallet'], queryFn: walletApi.get })
  const profileQ = useQuery({ queryKey: ['profile'], queryFn: userApi.getProfile })

  const name = user?.name || profileQ.data?.name
  const balance = walletQ.data?.currentBalance
  const upgradeDaysLeft = walletQ.data?.upgradeDaysLeft ?? 5
  const hasPackage = Boolean(walletQ.data?.activePackage)

  return (
    <div className="space-y-4">
      <QueryState
        isLoading={walletQ.isLoading}
        isError={walletQ.isError}
        error={walletQ.error}
        skeletonCount={2}
      >
        <HeroCard name={name} balance={balance} />
      </QueryState>

      {walletQ.isLoading ? <Skeleton className="h-44 w-full" /> : <QuickGrid />}

      {walletQ.isLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <PackageUpgradeCard upgradeDaysLeft={upgradeDaysLeft} hasPackage={hasPackage} />
      )}
    </div>
  )
}
