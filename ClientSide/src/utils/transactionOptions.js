export const TYPE_LABELS = {
  task_payment: 'Task payment',
  task_bonus: 'Task bonus',
  bonus: 'Bonus',
  referral_commission: 'Referral commission',
  package_purchase: 'Package purchase',
  withdrawal: 'Withdrawal',
  withdrawal_refund: 'Withdrawal refund',
  admin_adjustment: 'Admin adjustment',
  reversal: 'Reversal',
}

export const TYPE_OPTIONS = [
  { value: 'all', label: 'All types' },
  ...Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })),
]

const REFERENCE_ROUTES = {
  submission: '/admin/submissions',
  withdrawal: '/admin/withdrawals',
  package_request: '/admin/package-requests',
  referral: '/admin/referral-approvals',
  bonus: '/admin/bonuses',
}

export const referenceHref = (tx) => {
  if (tx.referenceType === 'admin') return `/admin/users/${tx.userId}`
  return REFERENCE_ROUTES[tx.referenceType] ?? null
}
