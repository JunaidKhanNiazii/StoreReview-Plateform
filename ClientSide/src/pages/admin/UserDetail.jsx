import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Copy } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import SideDrawer from '../../components/admin/SideDrawer.jsx'
import ReasonDialog from '../../components/admin/ReasonDialog.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import usersApi from '../../api/admin/users.api.js'
import UserDetailHeader from '../../components/admin/users/UserDetailHeader.jsx'
import UserOverview from '../../components/admin/users/UserOverview.jsx'
import AdjustBalanceDrawer from '../../components/admin/users/AdjustBalanceDrawer.jsx'
import { UserPackageTab, UserTransactionsTab, UserSubmissionsTab, UserBonusesTab, UserReferralsTab, UserWithdrawalsTab, UserActivityTab } from '../../components/admin/users/UserTabs.jsx'
import { copyToClipboard } from '../../utils/copyToClipboard.js'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'package', label: 'Package' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'submissions', label: 'Task submissions' },
  { id: 'bonuses', label: 'Bonuses' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'withdrawals', label: 'Withdrawals' },
  { id: 'activity', label: 'Activity' },
]

export default function UserDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('overview')
  const [blockOpen, setBlockOpen] = useState(false)
  const [unblockOpen, setUnblockOpen] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [tempPassword, setTempPassword] = useState(null)

  const query = useQuery({ queryKey: ['admin', 'users', id], queryFn: () => usersApi.get(id) })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'users', id] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'transactions'] })
  }

  const blockMutation = useMutation({
    mutationFn: (reason) => usersApi.block(id, reason),
    onSuccess: () => { invalidate(); setBlockOpen(false); toast.success('User blocked') },
    onError: (e) => toast.error(e.message || 'Unable to block user'),
  })

  const unblockMutation = useMutation({
    mutationFn: () => usersApi.unblock(id),
    onSuccess: () => { invalidate(); setUnblockOpen(false); toast.success('User unblocked') },
    onError: (e) => toast.error(e.message || 'Unable to unblock user'),
  })

  const verifyMutation = useMutation({
    mutationFn: () => usersApi.verifyEmail(id),
    onSuccess: () => { invalidate(); toast.success('Email verified') },
    onError: (e) => toast.error(e.message || 'Unable to verify email'),
  })

  const resetMutation = useMutation({
    mutationFn: () => usersApi.resetPassword(id),
    onSuccess: (data) => { invalidate(); setTempPassword(data.tempPassword); toast.success('Password reset') },
    onError: (e) => toast.error(e.message || 'Unable to reset password'),
  })

  const adjustMutation = useMutation({
    mutationFn: (payload) => usersApi.adjustBalance(id, payload),
    onSuccess: () => { invalidate(); setAdjustOpen(false); toast.success('Balance adjusted') },
    onError: (e) => toast.error(e.message || 'Unable to adjust balance'),
  })

  const loading = blockMutation.isPending || unblockMutation.isPending || verifyMutation.isPending || resetMutation.isPending || adjustMutation.isPending

  if (query.isPending) return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-32 rounded-xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </div>
  )

  if (query.isError) return (
    <div className="space-y-6">
      <Button variant="outline" size="sm" onClick={() => navigate('/admin/users')}>Back to users</Button>
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
        <p className="text-sm font-semibold text-error-700">Could not load this user.</p>
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
      </div>
    </div>
  )

  if (!query.data) return (
    <div className="space-y-6">
      <Button variant="outline" size="sm" onClick={() => navigate('/admin/users')}>Back to users</Button>
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-neutral-100 bg-white p-5">
        <p className="text-sm font-semibold text-neutral-800">No user matches this link.</p>
        <p className="text-sm text-neutral-500">The user may have been removed, or the address is incorrect.</p>
      </div>
    </div>
  )

  const user = query.data

  return (
    <div className="space-y-6">
      <UserDetailHeader
        user={user}
        onBack={() => navigate('/admin/users')}
        onBlock={() => setBlockOpen(true)}
        onUnblock={() => setUnblockOpen(true)}
        onVerify={() => verifyMutation.mutate()}
        onResetPassword={() => resetMutation.mutate()}
        onAdjust={() => setAdjustOpen(true)}
        loading={loading}
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeTab === tab.id ? 'bg-primary-700 text-white' : 'bg-white text-neutral-600 hover:bg-neutral-100'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && <UserOverview overview={user.overview} />}
      {activeTab === 'package' && <UserPackageTab user={user} />}
      {activeTab === 'transactions' && <UserTransactionsTab user={user} />}
      {activeTab === 'submissions' && <UserSubmissionsTab user={user} />}
      {activeTab === 'bonuses' && <UserBonusesTab user={user} />}
      {activeTab === 'referrals' && <UserReferralsTab user={user} />}
      {activeTab === 'withdrawals' && <UserWithdrawalsTab user={user} />}
      {activeTab === 'activity' && <UserActivityTab user={user} />}

      <SideDrawer open={adjustOpen} onClose={() => setAdjustOpen(false)} title="Adjust balance"
        footer={null}>
        <AdjustBalanceDrawer
          user={user}
          currentBalance={user.overview?.balance ?? 0}
          onSave={adjustMutation.mutate}
          onCancel={() => setAdjustOpen(false)}
          loading={adjustMutation.isPending}
        />
      </SideDrawer>

      <ReasonDialog
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        onConfirm={(reason) => blockMutation.mutate(reason)}
        title={`Block ${user.name}?`}
        message="Blocked users cannot log in. This action will be logged."
        confirmLabel="Block user"
        placeholder="Why is this account being blocked?"
        loading={blockMutation.isPending}
      />

      <ConfirmDialog
        open={unblockOpen}
        onClose={() => setUnblockOpen(false)}
        onConfirm={() => unblockMutation.mutate()}
        title={`Unblock ${user.name}?`}
        message="The user will be able to log in again. This action will be logged."
        loading={unblockMutation.isPending}
      />

      <Modal open={Boolean(tempPassword)} onClose={() => setTempPassword(null)} title="Temporary password"
        footer={<Button variant="primary" className="w-full" onClick={() => setTempPassword(null)}>Done</Button>}>
        <div className="space-y-3 text-sm">
          <p className="text-neutral-600">A temporary password was generated for {user.name}. Share it securely — it will not be shown again.</p>
          <div className="flex items-center gap-2 rounded-xl bg-neutral-50 p-3">
            <code className="flex-1 font-mono text-sm font-semibold text-neutral-800">{tempPassword}</code>
            <button type="button" onClick={() => copyToClipboard(tempPassword, 'Password')}
              className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-primary-700">
              <Copy size={16} />
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
