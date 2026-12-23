import { useQuery } from '@tanstack/react-query'
import { mockReviews, delay } from '../../api/mockData.js'
import QueryState from '../../components/common/QueryState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import { formatDate } from '../../utils/formatDate.js'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

async function fetchReviews() {
  if (USE_MOCK) {
    await delay(400)
    return mockReviews
  }
  const { default: api } = await import('../../api/axios.js')
  const { data } = await api.get('/reviews')
  return data
}

export default function Reviews() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['reviews'], queryFn: fetchReviews })

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold text-neutral-800">Reviews</h1>
      <p className="mt-1 text-sm text-neutral-500">Store reviews you have submitted.</p>
      <div className="mt-4">
        <QueryState
          isLoading={isLoading}
          isError={isError}
          error={error}
          isEmpty={!data || data.length === 0}
          emptyTitle="No reviews yet"
          emptyDescription="Submit a review from a task to see it here."
        >
          <ul className="space-y-2">
            {data.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4">
                <div>
                  <div className="font-medium text-neutral-800">{r.storeName}</div>
                  <div className="text-xs text-neutral-500">{formatDate(r.date)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-neutral-700">Rating: {r.rating}/5</span>
                  <StatusBadge status={r.status} />
                </div>
              </li>
            ))}
          </ul>
        </QueryState>
      </div>
    </div>
  )
}
