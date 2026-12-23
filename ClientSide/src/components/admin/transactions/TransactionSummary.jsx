/* eslint-disable react/prop-types */
import { TrendingUp, TrendingDown, Clock, Hash } from 'lucide-react'
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function TransactionSummary({ summary, loading = false }) {
  const cards = [
    { label: 'Total credited', value: formatCurrency(summary?.credited ?? 0), icon: TrendingUp, tone: 'text-success-700', bg: 'bg-success-50' },
    { label: 'Total debited', value: formatCurrency(summary?.debited ?? 0), icon: TrendingDown, tone: 'text-error-700', bg: 'bg-error-50' },
    { label: 'Pending', value: summary?.pending ?? 0, icon: Clock, tone: 'text-warning-700', bg: 'bg-warning-50' },
    { label: 'Total count', value: summary?.count ?? 0, icon: Hash, tone: 'text-primary-700', bg: 'bg-primary-50' },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{card.label}</p>
              <p className={`mt-2 font-heading text-2xl font-bold ${card.tone} ${loading ? 'opacity-40' : ''}`}>{card.value}</p>
            </div>
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${card.bg} ${card.tone}`}>
              <card.icon size={20} />
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
