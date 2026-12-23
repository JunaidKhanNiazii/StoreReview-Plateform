/* eslint-disable react/prop-types */
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function ReportStatCards({ cards = [], loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-neutral-100" />
        ))}
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{card.label}</p>
          <p className="mt-1 text-xl font-bold text-neutral-800">{card.currency ? formatCurrency(card.value) : card.value}</p>
          {card.sub && <p className="mt-0.5 text-xs text-neutral-500">{card.sub}</p>}
        </div>
      ))}
    </div>
  )
}
