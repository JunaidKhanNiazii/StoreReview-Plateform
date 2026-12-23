/* eslint-disable react/prop-types */
import Skeleton from '../ui/Skeleton.jsx'

const trendTone = {
  up: 'bg-success-50 text-success-700',
  down: 'bg-error-50 text-error-700',
  flat: 'bg-neutral-100 text-neutral-600',
}

export default function StatCard({ label, value, icon: Icon, trend, loading = false }) {
  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-28" />
          ) : (
            <p className="mt-2 truncate font-heading text-2xl font-bold text-neutral-800">{value}</p>
          )}
        </div>
        {Icon && (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
            <Icon size={20} />
          </span>
        )}
      </div>
      {trend && !loading && (
        <span className={`mt-3 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${trendTone[trend.direction]}`}>
          {trend.label}
        </span>
      )}
    </div>
  )
}
