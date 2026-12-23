import Skeleton from '../ui/Skeleton.jsx'
import EmptyState from './EmptyState.jsx'
import { AlertCircle } from 'lucide-react'

/*
 * Renders the standard loading / error / empty states for a react-query result.
 * Pass `data`, `isLoading`, `isError`, `error`, and `empty` (boolean) plus
 * an `emptyTitle`. Renders children only when data is present and not empty.
 */
export default function QueryState({
  isLoading,
  isError,
  error,
  isEmpty,
  emptyTitle = 'Nothing here yet',
  emptyDescription = '',
  skeletonCount = 3,
  children,
}) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }
  if (isError) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
        <AlertCircle size={18} />
        {error?.message || 'Something went wrong'}
      </div>
    )
  }
  if (isEmpty) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }
  return children
}
