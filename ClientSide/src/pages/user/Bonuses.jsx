import { useQuery } from '@tanstack/react-query'
import bonusApi from '../../api/bonus.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'

export default function Bonuses() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['bonuses'], queryFn: bonusApi.list })

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold text-neutral-800">Bonuses</h1>
      <p className="mt-1 text-sm text-neutral-500">Signup, referral and promotional bonuses credited to you.</p>
      <div className="mt-4">
        <QueryState
          isLoading={isLoading}
          isError={isError}
          error={error}
          isEmpty={!data || data.length === 0}
          emptyTitle="No bonuses yet"
          emptyDescription="Bonuses will appear here once credited."
        >
          <ul className="space-y-2">
            {data.map((b) => (
              <li key={b.id} className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4">
                <div>
                  <div className="font-medium text-neutral-800">{b.title}</div>
                  <div className="text-xs text-neutral-500">{formatDate(b.date)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-success-700">{formatCurrency(b.amount)}</span>
                  <StatusBadge status={b.status} />
                </div>
              </li>
            ))}
          </ul>
        </QueryState>
      </div>
    </div>
  )
}
