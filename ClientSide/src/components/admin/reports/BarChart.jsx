/* eslint-disable react/prop-types */
import EmptyState from '../../common/EmptyState.jsx'
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function BarChart({ data = [], color = 'primary', loading }) {
  if (loading) {
    return <div className="h-48 w-full animate-pulse rounded-2xl bg-neutral-100" />
  }
  if (!data.length) {
    return <EmptyState title="No data" description="No data in this range." />
  }
  const max = Math.max(...data.map((d) => d.value), 1)
  const colorClass = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
  }[color] || 'bg-primary-500'

  return (
    <div className="flex items-end gap-2 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
      {data.map((item) => {
        const pct = Math.round((item.value / max) * 100)
        return (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-semibold text-neutral-600">{formatCurrency(item.value)}</span>
            <div className="flex h-32 w-full items-end">
              <div
                className={`${colorClass} w-full rounded-t-lg transition-all`}
                style={{ height: `${Math.max(pct, 3)}%` }}
              />
            </div>
            <span className="truncate text-[10px] text-neutral-500">{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}
