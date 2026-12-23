import { ChevronRight } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function WalletStatCard({ label, value, description, icon: Icon, onClick }) {
  return <button type="button" onClick={onClick} className="flex min-h-[116px] w-full items-center gap-3 rounded-3xl border border-warning-200 bg-warning-50 p-4 text-left shadow-[0_4px_14px_rgba(245,158,11,0.12)] transition hover:-translate-y-0.5"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-primary-700"><Icon size={28} /></span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-neutral-700">{label}</span><span className="mt-1 block font-heading text-xl font-bold text-primary-800">{formatCurrency(value)}</span><span className="mt-1 block text-[11px] text-neutral-600">{description}</span></span><ChevronRight size={22} className="shrink-0 text-primary-800" /></button>
}
