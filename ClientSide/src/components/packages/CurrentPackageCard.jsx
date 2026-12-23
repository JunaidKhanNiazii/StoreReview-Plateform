/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { CalendarClock, Crown } from 'lucide-react'
import StatusBadge from '../common/StatusBadge.jsx'
import Button from '../ui/Button.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'

function PackageBadge({ tier = 'gold' }) {
  const colors = { bronze: '#d97706', silver: '#64748b', gold: '#f59e0b', purple: '#7c3aed' }
  const color = colors[tier] || colors.gold
  return <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #fff7b2, ${color})` }}><Crown size={42} color="white" fill="white" strokeWidth="1.5" /></span>
}

export default function CurrentPackageCard({ pkg, packages = [] }) {
  if (!pkg) {
    return <section className="rounded-3xl border border-primary-100 bg-primary-100 p-5 sm:p-6"><p className="text-sm font-semibold text-primary-800">Your Current Package</p><h2 className="mt-1 font-heading text-2xl font-bold text-primary-900">No active package</h2><p className="mt-1 text-sm text-neutral-600">Choose a package below to start earning.</p></section>
  }

  const source = packages.find((item) => item.id === pkg.id) || pkg
  const start = new Date(pkg.startDate)
  const expiry = new Date(pkg.expiryDate)
  const totalDays = Math.max(1, Math.ceil((expiry - start) / 86400000))
  const daysLeft = Math.max(0, Math.ceil((expiry - new Date()) / 86400000))
  const progress = Math.min(100, Math.max(0, ((new Date() - start) / (expiry - start)) * 100))
  const expired = pkg.status === 'expired' || daysLeft === 0
  const status = expired ? 'expired' : pkg.status || 'active'

  return <section className="rounded-3xl border border-primary-100 bg-primary-100 p-5 sm:p-6"><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><PackageBadge tier={source.tier} /><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-primary-900">Your Current Package</p><h2 className="mt-1 font-heading text-2xl font-bold text-primary-900">{source.name}</h2><span className="mt-2 inline-flex rounded-full bg-primary-200/70 px-3 py-1 text-sm font-bold text-primary-800">Investment: {formatCurrency(source.investment)}</span><div className="mt-3 max-w-[360px]"><div className="flex items-center justify-between gap-3 text-[11px] text-neutral-600"><span className="inline-flex items-center gap-1"><CalendarClock size={13} />Expires {formatDate(pkg.expiryDate)} ({daysLeft} days left)</span><span>{Math.round(progress)}%</span></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/70"><div className="h-full rounded-full bg-primary-600" style={{ width: `${progress}%` }} /></div><span className="sr-only">{totalDays} total days</span></div></div><div className="flex shrink-0 flex-col items-start gap-2 sm:items-end"><StatusBadge status={status} />{expired && <Link to={`/packages/buy/${source.id}`}><Button size="sm">Renew</Button></Link>}</div></div></section>
}
