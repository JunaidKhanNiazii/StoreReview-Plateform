/* eslint-disable react/prop-types */
import { BadgeCheck, ClipboardList } from 'lucide-react'

export default function TaskStoreHeader({ store }) {
  return <div className="flex items-center gap-3 rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl p-2" style={{ backgroundColor: store.logoBg || '#f3f6fb' }}>{store.logo ? <img src={store.logo} alt="" className="h-full w-full object-contain" /> : <span className="text-xl font-black text-primary-700">{store.name.split(' ').map((part) => part[0]).join('').slice(0, 3)}</span>}</div><div className="min-w-0"><div className="flex items-center gap-1.5"><h1 className="truncate font-heading text-xl font-bold text-primary-950">{store.name}</h1>{store.verified && <BadgeCheck size={20} fill="currentColor" className="shrink-0 text-white" style={{ color: store.verifiedColor || '#f97316' }} />}</div><p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500"><ClipboardList size={16} />{store.category}</p></div></div>
}
