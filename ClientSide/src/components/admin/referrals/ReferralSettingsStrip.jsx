/* eslint-disable react/prop-types */
import { ShieldCheck } from 'lucide-react'

export default function ReferralSettingsStrip({ autoApproveClean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-2">
        <ShieldCheck size={18} className="text-primary-700" />
        <div>
          <p className="text-sm font-semibold text-neutral-800">Auto-approve clean referrals</p>
          <p className="text-xs text-neutral-500">Referrals with no flags are credited automatically. Managed in Settings.</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-neutral-600">{autoApproveClean ? 'On' : 'Off'}</span>
        <span
          role="switch"
          aria-checked={autoApproveClean}
          aria-disabled="true"
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${autoApproveClean ? 'bg-primary-600' : 'bg-neutral-300'}`}
        >
          <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${autoApproveClean ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </span>
      </div>
    </div>
  )
}
