import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Clock3, FileCheck2, WalletCards, Wallet } from 'lucide-react'
import walletApi from '../../api/wallet.api.js'
import paymentApi from '../../api/payment.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import WalletStatCard from '../../components/wallet/WalletStatCard.jsx'
import WithdrawModal from '../../components/wallet/WithdrawModal.jsx'
import WithdrawalDetailSheet from '../../components/wallet/WithdrawalDetailSheet.jsx'
import BalanceBreakdownSheet from '../../components/wallet/BalanceBreakdownSheet.jsx'
import WithdrawalHistory from '../../components/wallet/WithdrawalHistory.jsx'

export default function WalletPage() {
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [breakdownOpen, setBreakdownOpen] = useState(false)
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null)
  const [historyFilter, setHistoryFilter] = useState('all')
  const historyRef = useRef(null)
  const navigate = useNavigate()

  const walletQ = useQuery({ queryKey: ['wallet'], queryFn: walletApi.get })
  const methodsQ = useQuery({ queryKey: ['payment-methods'], queryFn: paymentApi.getMethods })
  const accountsQ = useQuery({ queryKey: ['user-payment-accounts'], queryFn: paymentApi.getUserAccounts })
  const withdrawalsQ = useQuery({ queryKey: ['withdrawals'], queryFn: walletApi.getTransactions })

  const data = walletQ.data
  const withdrawals = withdrawalsQ.data || []
  const pendingWithdrawal = data?.pendingWithdrawal ?? 0
  const totalApprovedWithdrawal = data?.totalApprovedWithdrawal ?? 0

  const focusHistory = (filter) => {
    setHistoryFilter(filter)
    historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-primary-gradient p-5 text-white shadow-[0_10px_30px_rgba(0,87,255,0.25)]">
        <h1 className="font-heading text-2xl font-bold">My Wallet</h1>
        <p className="mt-1 max-w-[250px] text-sm leading-relaxed text-white/85">Manage your balance and withdrawals all in one place.</p>
      </div>

      <QueryState isLoading={walletQ.isLoading} isError={walletQ.isError} error={walletQ.error} isEmpty={!data}>
        <div className="grid grid-cols-2 gap-3">
          <WalletStatCard label="Current Balance" value={data.currentBalance} description="Available for withdrawal" icon={Wallet} onClick={() => navigate('/transactions')} />
          <WalletStatCard label="Review Balance" value={data.approvedTaskPayments ?? data.approvedPayments} description="Total from reviews" icon={FileCheck2} onClick={() => setBreakdownOpen(true)} />
          <WalletStatCard label="Pending Withdrawal" value={pendingWithdrawal} description="Withdrawal under process" icon={Clock3} onClick={() => focusHistory('pending')} />
          <WalletStatCard label="Total Approved Withdrawal" value={totalApprovedWithdrawal} description="Successfully withdrawn" icon={WalletCards} onClick={() => focusHistory('completed')} />
        </div>

        <button type="button" onClick={() => setWithdrawOpen(true)} className="mx-auto flex w-[82%] items-center justify-center gap-3 rounded-2xl bg-primary-600 px-5 py-4 font-heading text-lg font-bold text-white shadow-[0_8px_20px_rgba(0,87,255,0.25)] transition hover:bg-primary-700"><Wallet size={23} /> Withdraw Now <span className="text-2xl leading-none">→</span></button>

        <div ref={historyRef}>
          {withdrawalsQ.isLoading ? <Skeleton className="h-72 w-full" /> : withdrawalsQ.isError ? <div className="rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700">Unable to load withdrawal history.</div> : <WithdrawalHistory items={withdrawals} filter={historyFilter} setFilter={setHistoryFilter} onSelect={setSelectedWithdrawal} />}
        </div>
      </QueryState>

      <WithdrawModal open={withdrawOpen} onClose={() => setWithdrawOpen(false)} balance={data?.currentBalance || 0} methods={methodsQ.data || []} accounts={accountsQ.data || []} minWithdrawal={data?.settings?.minWithdrawal || 0} rules={data?.paymentRules || []} />
      <WithdrawalDetailSheet item={selectedWithdrawal} onClose={() => setSelectedWithdrawal(null)} />
      <BalanceBreakdownSheet open={breakdownOpen} onClose={() => setBreakdownOpen(false)} wallet={data || {}} />
    </div>
  )
}
