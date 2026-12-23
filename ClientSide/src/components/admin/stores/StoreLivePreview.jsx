/* eslint-disable react/prop-types */
import StoreCard from '../../tasks/StoreCard.jsx'

export default function StoreLivePreview({ store }) {
  if (!store) return null
  return (
    <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
      <p className="mb-3 text-xs font-semibold text-neutral-500">Live preview (as users see it)</p>
      <div className="max-w-sm">
        <StoreCard store={{ ...store, todayStatus: 'available' }} />
      </div>
    </div>
  )
}
