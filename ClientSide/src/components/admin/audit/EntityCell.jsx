/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'

const ENTITY_ROUTES = {
  package: '/admin/packages',
  platform: '/admin/platforms',
  bonus: '/admin/bonuses',
  referral_rule: '/admin/referral-rules',
  referral: '/admin/referral-approvals',
  settings: '/admin/settings',
  payment_method: '/admin/payment-methods',
  withdrawal: '/admin/withdrawals',
  user: '/admin/users',
  ticket: '/admin/tickets',
  transaction: '/admin/transactions',
  submission: '/admin/submissions',
  package_request: '/admin/package-requests',
}

const ENTITY_LABELS = {
  package: 'Package',
  platform: 'Platform',
  bonus: 'Bonus',
  referral_rule: 'Referral rule',
  referral: 'Referral',
  settings: 'Settings',
  payment_method: 'Payment method',
  withdrawal: 'Withdrawal',
  user: 'User',
  ticket: 'Ticket',
  transaction: 'Transaction',
  submission: 'Submission',
  package_request: 'Package request',
}

export default function EntityCell({ type, name, entityId }) {
  const base = ENTITY_ROUTES[type]
  const label = ENTITY_LABELS[type] || type
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold text-neutral-700">{label}</p>
      {base ? (
        <Link to={`${base}`} className="inline-flex items-center gap-1 text-xs text-primary-700 hover:underline">
          {name} <ExternalLink size={11} />
        </Link>
      ) : (
        <p className="truncate text-xs text-neutral-500">{name}</p>
      )}
    </div>
  )
}
