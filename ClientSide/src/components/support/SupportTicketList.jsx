/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import StatusBadge from '../common/StatusBadge.jsx'
import EmptyState from '../common/EmptyState.jsx'
import { formatDate } from '../../utils/formatDate.js'

const filters = [{ key: 'all', label: 'All' }, { key: 'open', label: 'Open' }, { key: 'in_progress', label: 'In Progress' }, { key: 'resolved', label: 'Resolved' }, { key: 'closed', label: 'Closed' }]

export default function SupportTicketList({ tickets = [], filter, onFilterChange }) {
  const visible = filter === 'all' ? tickets : tickets.filter((ticket) => ticket.status === filter)
  return <div><div className="mb-4 flex gap-2 overflow-x-auto pb-1">{filters.map((item) => <button type="button" key={item.key} onClick={() => onFilterChange(item.key)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${filter === item.key ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700'}`}>{item.label}</button>)}</div>{visible.length === 0 ? <EmptyState title="No tickets found" description="Tickets matching this filter will appear here." /> : <div className="space-y-2">{visible.map((ticket) => <Link key={ticket.id} to={`/support/tickets/${String(ticket.id ?? ticket.ticketNo)}`} className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.05)] transition hover:border-primary-200"><span className="min-w-0 flex-1"><span className="block text-[11px] font-bold text-primary-700">{ticket.ticketNo}</span><span className="mt-0.5 block truncate text-sm font-bold text-neutral-800">{ticket.subject}</span><span className="mt-1 block text-xs text-neutral-500">{ticket.category} · {formatDate(ticket.createdAt)}</span></span><span className="flex shrink-0 items-center gap-2"><StatusBadge status={ticket.status} /><ChevronRight size={17} className="text-neutral-400" /></span></Link>)}</div>}</div>
}
