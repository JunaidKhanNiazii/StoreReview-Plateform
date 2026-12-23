/* eslint-disable react/prop-types */
import { ArrowRight, Clock3, Star } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

function PlatformLogo({ platform }) {
  return platform.logo ? <img src={platform.logo} alt="" className="h-16 w-16 rounded-full object-contain" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-3xl font-black text-primary-700">{platform.name.charAt(0)}</span>
}

export default function PlatformCard({ platform, currentPackage, hasActivePackage }) {
  const navigate = useNavigate()
  const state = platform.state || (platform.status === 'coming_soon' ? 'soon' : 'locked')
  const reason = state === 'soon' ? 'This platform will be available soon' : 'Upgrade your package to unlock this platform'
  const cardClass = state === 'open' ? 'bg-white' : 'bg-neutral-50/80'

  return <article className={`relative flex min-h-[300px] flex-col items-center overflow-hidden rounded-3xl border border-primary-100 p-4 text-center shadow-[0_6px_20px_rgba(25,104,220,0.09)] transition ${state === 'open' ? 'hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(25,104,220,0.16)]' : ''} ${cardClass}`} aria-disabled={state !== 'open'} title={state !== 'open' ? reason : undefined}>{state !== 'open' && <div className="absolute right-0 top-0 h-14 w-14 overflow-hidden"><div className="absolute -right-7 top-2 flex h-7 w-20 rotate-45 items-center justify-center bg-neutral-400 text-white"><Clock3 size={15} /></div></div>}<div className="grid h-24 w-24 place-items-center rounded-full border border-neutral-100 bg-white shadow-[0_4px_12px_rgba(25,104,220,0.08)]"><PlatformLogo platform={platform} /></div><h2 className="mt-3 font-heading text-xl font-bold text-primary-950">{platform.name}</h2><p className="mt-1 min-h-[52px] text-sm leading-5 text-neutral-500">{platform.description}</p>{state === 'soon' && <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700"><Clock3 size={14} /> Available Soon</span>}{state === 'locked' && <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-warning-50 px-3 py-1 text-xs font-semibold text-warning-700"><Clock3 size={14} /> Upgrade to unlock</span>}<div className="mt-auto w-full pt-3">{state === 'open' ? <button type="button" onClick={() => navigate(`/tasks/platform/${platform.id}`)} className="flex w-full items-center justify-between rounded-full bg-primary-gradient px-5 py-3 text-base font-bold text-white shadow-md shadow-primary-700/20 transition hover:brightness-105"><Star size={21} fill="currentColor" /><span>Review</span><ArrowRight size={23} /></button> : state === 'locked' ? <Link to="/packages" className="flex w-full items-center justify-center rounded-full bg-neutral-300 px-5 py-3 text-base font-bold text-white transition hover:bg-neutral-400">Upgrade</Link> : <button type="button" disabled className="flex w-full items-center justify-between rounded-full bg-neutral-300 px-5 py-3 text-base font-bold text-white"><Star size={21} /><span>Review</span><ArrowRight size={23} /></button>}</div></article>
}
