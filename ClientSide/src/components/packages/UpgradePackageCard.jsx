/* eslint-disable react/prop-types */
import { BarChart3, Check, Crown, ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency.js'

const TIER_COLORS = { bronze: '#d97706', silver: '#64748b', gold: '#f59e0b', purple: '#7c3aed' }

function TierBadge({ pkg }) {
  const color = TIER_COLORS[pkg.tier] || TIER_COLORS.gold
  return <div className="flex w-[116px] shrink-0 flex-col items-center gap-2"><span className="grid h-20 w-20 place-items-center rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #ffffff, ${color})` }}><Crown size={42} color="white" fill="white" strokeWidth="1.5" /></span><span className="rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: `${color}22`, color }}>{pkg.name}</span></div>
}

export default function UpgradePackageCard({ pkg, pending, hasPendingRequest, upgradeClosed }) {
  const earnMin = pkg.earnMin ?? pkg.dailyEarning
  const earnMax = pkg.earnMax ?? pkg.dailyEarning
  const earnLabel = earnMin === earnMax ? formatCurrency(earnMin) : `${formatCurrency(earnMin)} - ${formatCurrency(earnMax)}`
  const features = pkg.features || []
  const disabled = upgradeClosed || hasPendingRequest || pending
  const label = pending ? 'Request pending' : 'Upgrade Now'

  return <article className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,87,255,0.14)] sm:p-5"><div className="grid items-center gap-4 sm:grid-cols-[116px_minmax(135px,1fr)_minmax(190px,1.35fr)_168px]"><TierBadge pkg={pkg} /><div className="border-t border-primary-100 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"><p className="text-xs font-semibold text-neutral-500">Investment</p><p className="mt-1 font-heading text-2xl font-bold text-primary-700">{formatCurrency(pkg.investment)}</p></div><div className="border-t border-primary-100 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"><div className="flex items-start gap-2"><BarChart3 size={22} className="mt-0.5 shrink-0 text-success-600" /><div><p className="text-xs font-medium text-neutral-600">You can earn</p><span className="mt-1 inline-flex rounded-lg bg-success-100 px-2 py-1 font-heading text-base font-bold text-success-700">{earnLabel}</span><p className="mt-1 text-[11px] text-neutral-600">per day (approx)</p></div></div><ul className="mt-2 space-y-1">{features.map((feature) => <li key={feature} className="flex items-start gap-1.5 text-xs text-neutral-600"><Check size={15} className="mt-0.5 shrink-0 text-success-600" strokeWidth={3} />{feature}</li>)}</ul></div><div className="sm:pl-2"><Link to={`/packages/buy/${pkg.id}`} aria-disabled={disabled} title={hasPendingRequest && !pending ? 'You already have a request under review' : undefined} onClick={(event) => { if (disabled) event.preventDefault() }} className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-md transition ${disabled ? 'cursor-not-allowed bg-neutral-300 shadow-none' : 'bg-primary-gradient hover:brightness-105'}`}><ArrowUp size={21} />{label}</Link></div></div></article>
}
