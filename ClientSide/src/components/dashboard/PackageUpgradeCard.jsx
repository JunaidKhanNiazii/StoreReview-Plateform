import { Link } from 'react-router-dom'
import { ChevronRight, Crown, Clock } from 'lucide-react'

export default function PackageUpgradeCard({ upgradeDaysLeft, hasPackage = true }) {
  const closed = !hasPackage || upgradeDaysLeft === 0 || upgradeDaysLeft == null
  const to = hasPackage ? '/packages' : '/packages'
  const disabled = hasPackage && closed

  const card = (
    <div className="flex items-center gap-4 rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)] transition hover:shadow-[0_8px_24px_rgba(0,87,255,0.12)]">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent-50 text-accent-600">
        <Crown size={26} />
      </span>
      <div className="flex-1 leading-tight">
        <p className="font-heading text-base font-bold text-neutral-800">
          {hasPackage ? 'Package Upgrade' : 'Choose a package'}
        </p>
        <p className="mt-0.5 text-xs text-neutral-500">
          {hasPackage ? 'Upgrade your plan for more features' : 'Pick a plan to start earning'}
        </p>

        {hasPackage && !closed && (
          <div className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-xl bg-error-50 px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 ring-1 ring-error-200/60">
            <Clock size={13} className="shrink-0 text-error-600" />
            <span className="font-bold text-error-600">{upgradeDaysLeft} days left.</span>
            <span className="text-neutral-700">After this it will disappear. You can&apos;t upgrade package.</span>
          </div>
        )}
        {hasPackage && closed && (
          <p className="mt-2 text-[11px] font-semibold text-neutral-400">Upgrade window closed</p>
        )}
      </div>
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
          disabled
            ? 'bg-neutral-100 text-neutral-300'
            : 'bg-neutral-100 text-neutral-400 transition group-hover:bg-primary-50 group-hover:text-primary-700'
        }`}
      >
        <ChevronRight size={18} />
      </span>
    </div>
  )

  if (disabled) {
    return <div className="block opacity-90">{card}</div>
  }

  return (
    <Link to={to} className="group block">
      {card}
    </Link>
  )
}
