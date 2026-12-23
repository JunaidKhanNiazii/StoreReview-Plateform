import { Check, Clock3, Gift, Headset, PackageCheck, ShieldAlert, Users, X } from 'lucide-react'
import formatRelativeTime from '../../utils/formatRelativeTime.js'

const icons = {
  payment_approved: { icon: Check, color: 'text-success-600', bg: 'bg-success-50' },
  payment_rejected: { icon: X, color: 'text-error-600', bg: 'bg-error-50' },
  withdrawal_approved: { icon: Check, color: 'text-success-600', bg: 'bg-success-50' },
  withdrawal_rejected: { icon: X, color: 'text-error-600', bg: 'bg-error-50' },
  package_activated: { icon: PackageCheck, color: 'text-primary-600', bg: 'bg-primary-50' },
  package_rejected: { icon: X, color: 'text-error-600', bg: 'bg-error-50' },
  package_expiring: { icon: Clock3, color: 'text-warning-600', bg: 'bg-warning-50' },
  bonus_credited: { icon: Gift, color: 'text-success-600', bg: 'bg-success-50' },
  bonus_expired: { icon: ShieldAlert, color: 'text-error-600', bg: 'bg-error-50' },
  bonus_expiring: { icon: Clock3, color: 'text-warning-600', bg: 'bg-warning-50' },
  referral_pending: { icon: Users, color: 'text-warning-600', bg: 'bg-warning-50' },
  referral_credited: { icon: Users, color: 'text-success-600', bg: 'bg-success-50' },
  referral_rejected: { icon: Users, color: 'text-error-600', bg: 'bg-error-50' },
  ticket_reply: { icon: Headset, color: 'text-primary-600', bg: 'bg-primary-50' },
}

export default function NotificationItem({ notification, onOpen, onRemove }) {
  const style = icons[notification.type] || icons.ticket_reply
  const Icon = style.icon
  return <article className={`flex gap-3 rounded-2xl border border-neutral-100 p-3 shadow-[0_4px_16px_rgba(0,87,255,0.06)] transition hover:shadow-md sm:p-4 ${notification.read ? 'bg-white' : 'bg-primary-50/70'}`}><button type="button" onClick={() => onOpen(notification)} className="flex min-w-0 flex-1 gap-3 text-left"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${style.bg} ${style.color}`}><Icon size={19} /></span><span className="min-w-0 flex-1"><span className="flex items-start gap-2"><strong className="line-clamp-1 text-sm text-neutral-800">{notification.title}</strong>{!notification.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600" />}</span><span className="mt-1 line-clamp-2 block text-sm leading-5 text-neutral-500">{notification.message}</span><time dateTime={notification.createdAt} title={new Date(notification.createdAt).toLocaleString()} className="mt-1.5 block text-xs text-neutral-400">{formatRelativeTime(notification.createdAt)}</time></span></button><button type="button" onClick={() => onRemove(notification.id)} aria-label="Dismiss notification" className="h-8 w-8 shrink-0 rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700">×</button></article>
}
