import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import accountApi from '../../../api/admin/account.api.js'
import Skeleton from '../../ui/Skeleton.jsx'
import { formatRelativeTime } from '../../../utils/formatRelativeTime.js'

export default function MyActivityCard() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin', 'my-activity'],
    queryFn: accountApi.getMyActivity,
  })

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-base font-bold text-neutral-800">My activity</h2>
        <Link to="/admin/audit-logs" className="text-sm font-semibold text-primary-700 hover:underline">
          View all
        </Link>
      </div>

      {isPending && (
        <div className="mt-4 space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-4 flex flex-col items-start gap-2 rounded-xl bg-error-50 p-3">
          <p className="text-sm text-error-700">Could not load your activity.</p>
          <button type="button" onClick={() => refetch()} className="text-sm font-semibold text-primary-700 hover:underline">
            Try again
          </button>
        </div>
      )}

      {data && data.length === 0 && <p className="mt-4 text-sm text-neutral-500">No actions yet.</p>}

      {data && data.length > 0 && (
        <ul className="mt-4 divide-y divide-neutral-100">
          {data.slice(0, 10).map((entry) => (
            <li key={entry.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm text-neutral-800">{entry.action}</p>
                <p className="truncate text-xs text-neutral-500">{entry.entity}</p>
              </div>
              <time dateTime={entry.createdAt} className="shrink-0 text-xs text-neutral-400">
                {formatRelativeTime(entry.createdAt)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
