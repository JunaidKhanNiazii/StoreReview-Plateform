import { useQuery } from '@tanstack/react-query'
import accountApi from '../../api/admin/account.api.js'
import PageHeader from '../../components/admin/PageHeader.jsx'
import ProfileCard from '../../components/admin/account/ProfileCard.jsx'
import ChangePasswordCard from '../../components/admin/account/ChangePasswordCard.jsx'
import SecurityCard from '../../components/admin/account/SecurityCard.jsx'
import MyActivityCard from '../../components/admin/account/MyActivityCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'

export default function Account() {
  const { data: account, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'account'],
    queryFn: accountApi.getAccount,
  })

  return (
    <div className="space-y-6">
      <PageHeader title="My Account" subtitle="Manage your admin profile and security." />

      {isPending && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load your account.</p>
          <p className="text-sm text-error-600">{error?.message || 'Please try again.'}</p>
          <Button variant="outline" size="sm" loading={isFetching} onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}

      {account && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <ProfileCard account={account} />
          <ChangePasswordCard />
          <SecurityCard account={account} />
          <MyActivityCard />
        </div>
      )}
    </div>
  )
}
