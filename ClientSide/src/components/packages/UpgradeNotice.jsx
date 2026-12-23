/* eslint-disable react/prop-types */
import { Clock3 } from 'lucide-react'

export default function UpgradeNotice({ daysLeft }) {
  if (daysLeft > 0) {
    return <div className="inline-flex max-w-full items-center gap-2 rounded-xl bg-error-50 px-3 py-2 text-xs font-medium text-neutral-700 ring-1 ring-error-200/70"><Clock3 size={15} className="shrink-0 text-error-600" /><span><strong className="text-error-600">{daysLeft} days left.</strong> After this it will disappear. You can&apos;t upgrade package.</span></div>
  }
  if (daysLeft === 0) return <div className="inline-flex rounded-xl bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-500">Upgrade window closed</div>
  return null
}
