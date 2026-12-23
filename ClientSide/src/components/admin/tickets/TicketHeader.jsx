/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { UserRound, AlertTriangle } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'
import Button from '../../ui/Button.jsx'

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

export default function TicketHeader({ ticket, onStatusChange, onAssignToMe, statusLoading }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="font-mono text-xs font-semibold text-primary-700">{ticket.ticketNo}</p>
        <h1 className="mt-1 text-xl font-bold text-neutral-800">{ticket.subject}</h1>
        <p className="mt-1 text-xs text-neutral-500">
          {ticket.category} · {ticket.user?.name}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ticket.status === 'closed' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-semibold text-neutral-500">
            <AlertTriangle size={12} /> Closed
          </span>
        )}
        <label className="flex items-center gap-1 text-xs font-semibold text-neutral-600">
          Status
          <select
            value={ticket.status}
            onChange={(event) => onStatusChange(event.target.value)}
            disabled={statusLoading}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-2 text-xs text-neutral-700 outline-none focus:border-primary-500"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <Button variant="outline" size="sm" onClick={onAssignToMe} disabled={ticket.assignedAdmin?.id === 'adm_001'}>
          {ticket.assignedAdmin?.id === 'adm_001' ? 'Assigned to you' : 'Assign to me'}
        </Button>
        {ticket.user && (
          <Link to={`/admin/users/${ticket.user.id}`}>
            <Button variant="ghost" size="sm" rightIcon={UserRound}>View user</Button>
          </Link>
        )}
      </div>
    </div>
  )
}
