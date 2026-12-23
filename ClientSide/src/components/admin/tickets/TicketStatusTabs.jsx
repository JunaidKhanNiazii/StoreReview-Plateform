/* eslint-disable react/prop-types */
import StatusBadge from '../../common/StatusBadge.jsx'
import Badge from '../../ui/Badge.jsx'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'closed', label: 'Closed' },
]

export default function TicketStatusTabs({ active, counts = {}, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const count = counts[tab.key]
        const isActive = active === tab.key
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              isActive ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
            }`}
          >
            {tab.label}
            {count != null && (
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] ${
                  isActive ? 'bg-white/25 text-white' : 'bg-primary-100 text-primary-700'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function isOverdue(ticket) {
  if (ticket.status !== 'open') return false
  const age = Date.now() - new Date(ticket.createdAt).getTime()
  return age > 24 * 60 * 60 * 1000
}

export function OverdueChip({ ticket }) {
  if (!isOverdue(ticket)) return null
  return <Badge color="warning">Overdue</Badge>
}

export { TABS }
