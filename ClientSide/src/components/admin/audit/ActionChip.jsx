/* eslint-disable react/prop-types */
import Badge from '../../ui/Badge.jsx'

const ACTION_COLORS = {
  create: 'primary',
  update: 'primary',
  approve: 'success',
  reject: 'error',
  login: 'neutral',
  adjust: 'warning',
}

const ACTION_LABELS = {
  create: 'Create',
  update: 'Update',
  approve: 'Approve',
  reject: 'Reject / Deactivate',
  login: 'Login',
  adjust: 'Adjust',
}

export default function ActionChip({ type }) {
  return <Badge color={ACTION_COLORS[type] || 'neutral'}>{ACTION_LABELS[type] || type}</Badge>
}

export { ACTION_COLORS, ACTION_LABELS }
