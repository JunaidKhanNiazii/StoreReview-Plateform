/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import StatusBadge from '../../common/StatusBadge.jsx'
import Badge from '../../ui/Badge.jsx'
import Button from '../../ui/Button.jsx'
import { formatDate } from '../../../utils/formatDate.js'
import { isOverdue } from './TicketStatusTabs.jsx'

const senderLabel = (sender) => (sender === 'admin' ? 'Admin' : 'User')

export default function TicketRowActions({ ticket, onView }) {
  return <Button variant="ghost" size="sm" onClick={() => onView(ticket)}>View</Button>
}

export function TicketColumns({ onView }) {
  return [
    {
      key: 'ticketNo',
      label: 'Ticket No',
      sortable: true,
      render: (t) => (
        <span className="font-mono text-xs font-semibold text-primary-700">{t.ticketNo}</span>
      ),
    },
    {
      key: 'subject',
      label: 'Subject',
      sortable: true,
      render: (t) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-neutral-800">{t.subject}</p>
          {isOverdue(t) && <Badge color="warning">Overdue</Badge>}
        </div>
      ),
    },
    {
      key: 'user',
      label: 'User',
      sortable: true,
      render: (t) => (
        <div className="min-w-0">
          <p className="truncate text-sm text-neutral-800">{t.user?.name}</p>
          <p className="truncate text-xs text-neutral-500">{t.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (t) => <span className="text-xs text-neutral-600">{t.category}</span>,
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (t) => <span className="text-xs text-neutral-500">{formatDate(t.createdAt)}</span>,
    },
    {
      key: 'lastReply',
      label: 'Last reply',
      render: (t) =>
        t.lastReply ? (
          <div className="text-xs text-neutral-500">
            <p className="font-medium text-neutral-700">{senderLabel(t.lastReply.sender)}</p>
            <p>{formatDate(t.lastReply.createdAt, { hour: 'numeric', minute: '2-digit' })}</p>
          </div>
        ) : (
          <span className="text-xs text-neutral-400">No replies</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'assignedAdmin',
      label: 'Assigned',
      render: (t) =>
        t.assignedAdmin ? (
          <span className="text-xs font-medium text-neutral-700">{t.assignedAdmin.name}</span>
        ) : (
          <span className="text-xs text-neutral-400">Unassigned</span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => <TicketRowActions ticket={t} onView={onView} />,
    },
  ]
}
