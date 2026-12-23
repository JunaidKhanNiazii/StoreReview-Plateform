/* eslint-disable react/prop-types */
import { Clock3, Star } from 'lucide-react'

function PlatformLogo({ platform }) {
  return platform.logo ? (
    <img src={platform.logo} alt="" className="h-16 w-16 rounded-full object-contain" />
  ) : (
    <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-3xl font-black text-primary-700">
      {platform.name.charAt(0)}
    </span>
  )
}

export default function PlatformPreview({ platform }) {
  const soon = platform.status === 'coming_soon'
  const inactive = platform.status === 'inactive'
  const reason = soon ? 'Available soon' : inactive ? 'Inactive' : 'Available'
  return (
    <article className="relative flex min-h-[300px] flex-col items-center overflow-hidden rounded-3xl border border-primary-100 p-4 text-center shadow-[0_6px_20px_rgba(25,104,220,0.09)]">
      <div className="grid h-24 w-24 place-items-center rounded-full border border-neutral-100 bg-white shadow-[0_4px_12px_rgba(25,104,220,0.08)]">
        <PlatformLogo platform={platform} />
      </div>
      <h2 className="mt-3 font-heading text-xl font-bold text-primary-950">{platform.name}</h2>
      <p className="mt-1 min-h-[52px] text-sm leading-5 text-neutral-500">{platform.description}</p>
      {soon && (
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
          <Clock3 size={14} /> Available Soon
        </span>
      )}
      {inactive && (
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
          Inactive
        </span>
      )}
      <div
        className="mt-auto w-full rounded-2xl px-4 py-3 text-base font-bold text-white"
        style={{ background: `linear-gradient(135deg, ${platform.theme.from}, ${platform.theme.to})` }}
      >
        <span className="flex items-center justify-center gap-2">
          <Star size={18} fill="currentColor" />
          {reason}
        </span>
      </div>
    </article>
  )
}
