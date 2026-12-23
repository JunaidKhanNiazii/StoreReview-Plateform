/* eslint-disable react/prop-types */
import Badge from '../ui/Badge.jsx'

const STATUS_COLOR = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
  expired: 'neutral',
  credited: 'success',
  awaiting_approval: 'warning',
  completed: 'success',
  refunded: 'neutral',
  open: 'primary',
  in_progress: 'warning',
  resolved: 'success',
  closed: 'neutral',
  active: 'success',
  inactive: 'neutral',
  coming_soon: 'primary',
  blocked: 'error',
}

const STATUS_LABEL = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  expired: 'Expired',
  credited: 'Credited',
  awaiting_approval: 'Awaiting Approval',
  completed: 'Completed',
  refunded: 'Refunded',
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
  active: 'Active',
  inactive: 'Inactive',
  coming_soon: 'Coming Soon',
  blocked: 'Blocked',
}

export default function StatusBadge({ status }) {
  const color = STATUS_COLOR[status] || 'neutral'
  const label = STATUS_LABEL[status] || status
  return <Badge color={color}>{label}</Badge>
}
