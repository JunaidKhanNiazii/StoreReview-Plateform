/* eslint-disable react/prop-types */

export const USER_STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'unverified', label: 'Unverified' },
  { value: 'active_package', label: 'With active package' },
  { value: 'expired_package', label: 'Expired package' },
]

export default function UserStatusTabs({ active, counts, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {USER_STATUS_TABS.map((tab) => {
        const selected = active === tab.value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              selected ? 'bg-primary-700 text-white' : 'bg-white text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            {tab.label} ({counts?.[tab.value] ?? 0})
          </button>
        )
      })}
    </div>
  )
}
