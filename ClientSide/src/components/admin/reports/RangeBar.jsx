/* eslint-disable react/prop-types */
import Button from '../../ui/Button.jsx'

const PRESETS = ['today', '7d', '30d', 'month', 'custom']

const LABELS = {
  today: 'Today',
  '7d': '7 days',
  '30d': '30 days',
  month: 'This month',
  custom: 'Custom',
}

export default function RangeBar({ preset, custom, onPresetChange, onCustomChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-3 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPresetChange(p)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              preset === p ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
            }`}
          >
            {LABELS[p]}
          </button>
        ))}
      </div>
      {preset === 'custom' && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={custom.from}
            onChange={(event) => onCustomChange({ ...custom, from: event.target.value })}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-2 text-xs text-neutral-700 outline-none focus:border-primary-500"
          />
          <span className="text-xs text-neutral-400">to</span>
          <input
            type="date"
            value={custom.to}
            onChange={(event) => onCustomChange({ ...custom, to: event.target.value })}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-2 text-xs text-neutral-700 outline-none focus:border-primary-500"
          />
        </div>
      )}
    </div>
  )
}
