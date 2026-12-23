import { Link } from 'react-router-dom'
import { ChevronRight, Gift } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function BonusSection({ bonuses = [] }) {
  return (
    <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-50 text-primary-700">
            <Gift size={16} />
          </span>
          <h3 className="font-heading text-base font-bold text-neutral-800">Active Bonuses</h3>
        </div>
        <Link
          to="/bonuses"
          className="flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
        >
          Bonus History
          <ChevronRight size={14} />
        </Link>
      </div>

      {bonuses.length === 0 ? (
        <p className="mt-4 text-xs text-neutral-400">No active bonuses right now.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {bonuses.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between rounded-2xl bg-primary-50/60 px-4 py-3"
            >
              <div className="leading-tight">
                <p className="text-sm font-bold text-neutral-800">{b.name}</p>
                <p className="text-[11px] text-neutral-500">Ends in {b.daysLeft} days</p>
              </div>
              <span className="font-heading text-sm font-bold text-success-600">
                +{formatCurrency(b.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
