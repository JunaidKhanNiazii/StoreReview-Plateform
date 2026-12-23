import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader.jsx'
import FilterBar from '../../components/admin/FilterBar.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Button from '../../components/ui/Button.jsx'
import UserStatusTabs from '../../components/admin/users/UserStatusTabs.jsx'
import UserIdentityCell from '../../components/admin/users/UserIdentityCell.jsx'
import UserRowActions from '../../components/admin/users/UserRowActions.jsx'
import usersApi from '../../api/admin/users.api.js'
import { formatDate } from '../../utils/formatDate.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

const PAGE_SIZE = 12

const PACKAGE_OPTIONS = [
  { value: 'all', label: 'All packages' },
  { value: 'none', label: 'No package' },
  { value: 'Plan 1', label: 'Plan 1' },
  { value: 'Plan 2', label: 'Plan 2' },
  { value: 'Plan 3', label: 'Plan 3' },
  { value: 'Plan 4', label: 'Plan 4' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'unverified', label: 'Unverified' },
]

const VERIFIED_OPTIONS = [
  { value: 'all', label: 'Any' },
  { value: 'yes', label: 'Verified' },
  { value: 'no', label: 'Unverified' },
]

const EMPTY_DATE_RANGE = { from: '', to: '' }

export default function Users() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [pkg, setPkg] = useState('all')
  const [status, setStatus] = useState('all')
  const [verified, setVerified] = useState('all')
  const [dateRange, setDateRange] = useState(EMPTY_DATE_RANGE)
  const [sort, setSort] = useState({ key: 'joinedAt', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [pendingAction, setPendingAction] = useState(null)

  const filters = {
    search,
    tab,
    pkg,
    status,
    verified,
    joinedFrom: dateRange.from,
    joinedTo: dateRange.to,
    sortKey: sort.key,
    sortDir: sort.dir,
  }

  const query = useQuery({
    queryKey: ['admin', 'users', 'list', filters, page],
    queryFn: () => usersApi.list(filters, { page, pageSize: PAGE_SIZE }),
  })

  const toggleBlock = useMutation({
    mutationFn: ({ user, reason }) => (user.status === 'blocked' ? usersApi.unblock(user.id) : usersApi.block(user.id, reason)),
    onSuccess: (_, { user }) => {
      toast.success(user.status === 'blocked' ? `${user.name} has been unblocked` : `${user.name} has been blocked`)
      setPendingAction(null)
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(error?.message || 'Could not update this user. Try again.'),
  })

  const changeFilter = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const columns = [
    { key: 'name', label: 'User', sortable: true, render: (row) => <UserIdentityCell user={row} /> },
    { key: 'phone', label: 'Phone', render: (row) => <span className="font-mono text-xs text-neutral-600">{row.phone}</span> },
    { key: 'activePackage', label: 'Package', render: (row) => row.activePackage ? (
      <div>
        <p className="text-xs font-medium text-neutral-700">{row.activePackage.name}</p>
        <p className="text-xs text-neutral-500">{row.activePackage.expired ? 'Expired' : `Exp ${formatDate(row.activePackage.expiryDate)}`}</p>
      </div>
    ) : <span className="text-xs text-neutral-400">None</span> },
    { key: 'balance', label: 'Balance', align: 'right', sortable: true, render: (row) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(row.balance)}</span> },
    { key: 'pending', label: 'Pending', align: 'right', sortable: true, render: (row) => <span className="text-xs text-warning-700">{formatCurrency(row.pending)}</span> },
    { key: 'referralsCount', label: 'Referrals', align: 'center', sortable: true, render: (row) => <span className="text-xs text-neutral-600">{row.referralsCount}</span> },
    { key: 'joinedAt', label: 'Joined', sortable: true, render: (row) => <span className="text-xs text-neutral-500">{formatDate(row.joinedAt)}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'Actions', render: (row) => (
      <UserRowActions
        user={row}
        onView={(user) => navigate(`/admin/users/${user.id}`)}
        onBlockToggle={(user) => setPendingAction({ user, mode: user.status === 'blocked' ? 'unblock' : 'block' })}
      />
    ) },
  ]

  const resetFilters = () => {
    setSearch('')
    setPkg('all')
    setStatus('all')
    setVerified('all')
    setDateRange(EMPTY_DATE_RANGE)
    setPage(1)
  }

  const actionUser = pendingAction?.user
  const closeAction = () => setPendingAction(null)

  return (
    <div className="space-y-6">
      <PageHeader title="Users" subtitle="Manage all users, their packages, balances, and status." />

      <UserStatusTabs active={tab} counts={query.data?.counts} onChange={changeFilter(setTab)} />

      <FilterBar
        search={search}
        onSearchChange={changeFilter(setSearch)}
        searchPlaceholder="Search name, email, phone, or referral code"
        filters={[
          { key: 'pkg', label: 'Package', value: pkg, options: PACKAGE_OPTIONS, onChange: changeFilter(setPkg) },
          { key: 'status', label: 'Status', value: status, options: STATUS_OPTIONS, onChange: changeFilter(setStatus) },
          { key: 'verified', label: 'Email', value: verified, options: VERIFIED_OPTIONS, onChange: changeFilter(setVerified) },
        ]}
        dateRange={dateRange}
        onDateRangeChange={changeFilter(setDateRange)}
        onReset={resetFilters}
      />

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load users.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isError && (
        <DataTable
          columns={columns}
          rows={query.data?.rows ?? []}
          rowKey="id"
          loading={query.isPending}
          emptyTitle="No users"
          emptyDescription="No users match your filters."
          pageSize={PAGE_SIZE}
          serverPaging={{
            page: query.data?.page ?? page,
            pageCount: query.data?.pageCount ?? 1,
            total: query.data?.total ?? 0,
            sort,
            onPageChange: setPage,
            onSortChange: setSort,
          }}
        />
      )}

      <ConfirmDialog
        open={pendingAction?.mode === 'unblock'}
        onClose={closeAction}
        title="Unblock user"
        message={`Restore access for ${actionUser?.name ?? 'this user'}? They will be able to log in again.`}
        loading={toggleBlock.isPending}
        onConfirm={() => toggleBlock.mutate({ user: actionUser })}
      />

      <ReasonDialog
        open={pendingAction?.mode === 'block'}
        onClose={closeAction}
        title={`Block ${actionUser?.name ?? 'user'}`}
        message="The user will be unable to log in until the account is unblocked."
        confirmLabel="Block user"
        placeholder="Why is this account being blocked?"
        loading={toggleBlock.isPending}
        onConfirm={(reason) => toggleBlock.mutate({ user: actionUser, reason })}
      />
    </div>
  )
}
