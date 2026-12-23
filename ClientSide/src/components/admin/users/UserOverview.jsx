/* eslint-disable react/prop-types */
import { AlertTriangle } from 'lucide-react'
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function UserOverview({ overview }) {
  if (!overview) return null
  const cards = [
    { label: 'Current balance', value: overview.balance, tone: 'text-neutral-800' },
    { label: 'Review balance', value: overview.reviewBalance, tone: 'text-warning-700' },
    { label: 'Pending payments', value: overview.pendingPayments, tone: 'text-warning-700' },
    { label: 'Pending withdrawals', value: overview.pendingWithdrawals, tone: 'text-warning-700' },
    { label: 'Approved withdrawals', value: overview.approvedWithdrawals, tone: 'text-success-700' },
    { label: 'Bonus total', value: overview.bonusTotal, tone: 'text-primary-700' },
    { label: 'Referral earned', value: overview.referralEarned, tone: 'text-primary-700' },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-neutral-100 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{card.label}</p>
            <p className={`mt-2 font-heading text-xl font-bold ${card.tone}`}>{formatCurrency(card.value)}</p>
          </div>
        ))}
      </div>

      <div className={`rounded-xl p-4 ${overview.mismatch ? 'bg-error-50 border border-error-200' : 'bg-success-50 border border-success-200'}`}>
        <div className="flex items-center gap-2">
          {overview.mismatch ? <AlertTriangle size={16} className="text-error-600" /> : null}
          <p className={`text-sm font-semibold ${overview.mismatch ? 'text-error-700' : 'text-success-700'}`}>
            {overview.mismatch ? 'Ledger mismatch detected' : 'Ledger check passed'}
          </p>
        </div>
        <p className="mt-1 text-xs text-neutral-600">
          Stored balance: {formatCurrency(overview.balance)} · Computed from ledger: {formatCurrency(overview.ledgerSum)}
          {overview.mismatch && ' — these values differ. Please investigate.'}
        </p>
      </div>
    </div>
  )
}
