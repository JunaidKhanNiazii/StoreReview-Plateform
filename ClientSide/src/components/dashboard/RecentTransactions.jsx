import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'
import StatusBadge from '../common/StatusBadge.jsx'
import EmptyState from '../common/EmptyState.jsx'

export default function RecentTransactions({ items = [] }) {
  return (
    <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-bold text-neutral-800">Recent Transactions</h3>
        <Link
          to="/transactions"
          className="flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No transactions yet" description="Your recent activity will appear here." />
        </div>
      ) : (
        <ul className="mt-3 space-y-1">
          {items.map((tx) => {
            const positive = tx.type === 'earning' || tx.type === 'bonus'
            return (
              <li
                key={tx.id}
                className="flex items-center justify-between rounded-xl px-2 py-2.5 transition hover:bg-neutral-50"
              >
                <div className="leading-tight">
                  <p className="text-sm font-semibold capitalize text-neutral-800">{tx.type}</p>
                  <p className="text-[11px] text-neutral-500">{formatDate(tx.date)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-heading text-sm font-bold ${
                      positive ? 'text-success-600' : 'text-error-600'
                    }`}
                  >
                    {positive ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </span>
                  <StatusBadge status={tx.status} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
