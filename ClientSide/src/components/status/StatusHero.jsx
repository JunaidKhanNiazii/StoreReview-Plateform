import { Clock, Check, X } from 'lucide-react'

const VARIANTS = {
  pending: {
    cloud: 'bg-primary-100',
    icon: 'text-primary-600',
    pill: 'bg-primary-50 text-primary-700',
    PillIcon: Clock,
    pillLabel: 'Pending',
  },
  approved: {
    cloud: 'bg-success-100',
    icon: 'text-success-600',
    pill: 'bg-success-50 text-success-700',
    PillIcon: Check,
    pillLabel: 'Approved',
  },
  rejected: {
    cloud: 'bg-error-100',
    icon: 'text-error-600',
    pill: 'bg-error-50 text-error-700',
    PillIcon: X,
    pillLabel: 'Rejected',
  },
}

export default function StatusHero({ status, title, message }) {
  const variant = VARIANTS[status] || VARIANTS.pending
  const { cloud, icon, pill, PillIcon, pillLabel } = variant

  return (
    <div className="flex flex-col items-center text-center">
      <div className={`relative grid h-36 w-36 place-items-center rounded-full ${cloud}`}>
        {status === 'pending' ? (
          <PendingIllustration className={icon} />
        ) : status === 'approved' ? (
          <ApprovedIllustration className={icon} />
        ) : (
          <RejectedIllustration className={icon} />
        )}
      </div>

      <span className={`mt-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${pill}`}>
        <PillIcon size={14} strokeWidth={3} />
        {pillLabel}
      </span>

      <h1 className="mt-3 font-heading text-xl font-bold text-neutral-800">{title}</h1>
      <p className="mt-1.5 max-w-[280px] text-sm leading-relaxed text-neutral-500">{message}</p>
    </div>
  )
}

function PendingIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={`h-20 w-20 ${className}`} aria-hidden="true">
      <path d="M34 20h28v10l-4 20a10 10 0 0 1-20 0l-4-20V20Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M30 20h36" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 70v6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="68" cy="28" r="12" fill="white" stroke="currentColor" strokeWidth="3" />
      <path d="M68 23v5l3 3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ApprovedIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={`h-20 w-20 ${className}`} aria-hidden="true">
      <circle cx="48" cy="48" r="32" fill="white" stroke="currentColor" strokeWidth="4" />
      <path d="M34 48l10 10 20-22" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function RejectedIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={`h-20 w-20 ${className}`} aria-hidden="true">
      <circle cx="48" cy="48" r="32" fill="white" stroke="currentColor" strokeWidth="4" />
      <path d="M36 36l24 24M60 36 36 60" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
