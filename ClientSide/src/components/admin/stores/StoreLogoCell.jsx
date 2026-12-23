/* eslint-disable react/prop-types */
import { Image as ImageIcon, BadgeCheck, Star } from 'lucide-react'

function StoreLogo({ store }) {
  if (store.logo) return <img src={store.logo} alt="" className="h-full w-full rounded-xl object-contain" />
  const initials = store.name.split(' ').map((p) => p[0]).join('').slice(0, 3)
  return <span className="text-center text-sm font-black leading-tight text-primary-700">{initials}</span>
}

export default function StoreLogoCell({ store, size = 'sm' }) {
  const dim = size === 'sm' ? 'h-10 w-10' : 'h-16 w-16'
  return (
    <div className="flex items-center gap-2">
      <div className={`shrink-0 ${dim} rounded-xl p-1.5`} style={{ backgroundColor: store.logoBg || '#f3f6fb' }}>
        <StoreLogo store={store} />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1">
          <p className="truncate text-sm font-semibold text-neutral-800">{store.name}</p>
          {store.verified && <BadgeCheck size={14} fill="currentColor" strokeWidth={2.5} style={{ color: store.verifiedColor || '#f97316' }} className="shrink-0 text-white" />}
        </div>
        <p className="text-xs text-neutral-500">{store.category}</p>
      </div>
    </div>
  )
}

export function StoreRating({ rating, reviewsCount }) {
  return (
    <div className="flex items-center gap-1 text-xs text-neutral-500">
      <Star size={13} fill="currentColor" className="text-primary-600" />
      <strong className="text-primary-700">{rating}</strong>
      <span>({reviewsCount})</span>
    </div>
  )
}

export { StoreLogo }
