/* eslint-disable react/prop-types */
import { ShieldCheck, Lock } from 'lucide-react'

const MAX_LEVELS = 5

export default function SettingsCard({ settings, onLevelsChange, onAutoApproveChange, savingLevels = false }) {
  const handleLevels = (event) => {
    const next = Math.max(1, Math.min(MAX_LEVELS, Number(event.target.value) || 1))
    onLevelsChange(next)
  }

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-neutral-800">Referral settings</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-neutral-600">Number of levels</span>
          <input
            type="number"
            min="1"
            max={MAX_LEVELS}
            value={settings.levels}
            onChange={handleLevels}
            disabled={savingLevels}
            className="h-10 rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:opacity-60"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-neutral-600">Auto-approve clean referrals</span>
          <div className="flex h-10 items-center gap-2 rounded-xl border-2 border-neutral-200 px-3">
            <ShieldCheck size={16} className={settings.autoApproveClean ? 'text-primary-600' : 'text-neutral-400'} />
            <button
              type="button"
              aria-pressed={settings.autoApproveClean}
              onClick={() => onAutoApproveChange(!settings.autoApproveClean)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${settings.autoApproveClean ? 'bg-primary-600' : 'bg-neutral-300'}`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition ${settings.autoApproveClean ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-xs text-neutral-600">{settings.autoApproveClean ? 'On' : 'Off'}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-neutral-600">Require email verification</span>
          <div className="flex h-10 items-center gap-2 rounded-xl border-2 border-neutral-200 px-3 text-neutral-600">
            <Lock size={16} className="text-neutral-400" />
            <span className="text-xs">On (locked)</span>
          </div>
        </div>
      </div>
    </section>
  )
}
