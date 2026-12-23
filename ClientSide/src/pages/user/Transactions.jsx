import { useQuery } from '@tanstack/react-query'
import walletApi from '../../api/wallet.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'

const label = (type) => type.replace(/_/g, ' ')

export default function Transactions() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['ledger'], queryFn: () => walletApi.getLedger({ limit: 50 }) })

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold text-neutral-800">Transactions</h1>
      <div className="mt-4">
        <QueryState isLoading={isLoading} isError={isError} error={error} isEmpty={!data || data.length === 0} emptyTitle="No transactions yet">
          <ul className="space-y-2">
            {(data || []).map((t) => (
              <li key={t.id} className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4">
                <div>
                  <div className="font-medium capitalize text-neutral-800">{label(t.type)}</div>
                  <div className="text-xs text-neutral-500">{formatDate(t.date)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${t.direction === 'credit' ? 'text-success-600' : 'text-error-600'}`}>
                    {t.direction === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}
                  </span>
                  <StatusBadge status={t.status} />
                </div>
              </li>
            ))}
          </ul>
        </QueryState>
      </div>
    </div>
  )
}