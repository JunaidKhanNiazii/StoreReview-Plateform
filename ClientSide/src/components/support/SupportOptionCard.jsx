/* eslint-disable react/prop-types */
import { ArrowUpRight, ChevronRight, FileText, MessageCircle, Video } from 'lucide-react'

const iconMap = { whatsapp: MessageCircle, ticket: FileText, botim: Video }
const tintMap = { whatsapp: 'bg-success-50 border-success-100', ticket: 'bg-warning-50 border-warning-100', botim: 'bg-secondary-50 border-secondary-100' }
const iconMapColor = { whatsapp: 'bg-success-500', ticket: 'bg-warning-500', botim: 'bg-secondary-500' }

export default function SupportOptionCard({ type, title, description, actionLabel, url, onClick }) {
  const Icon = iconMap[type]
  const content = <><div className="flex items-start gap-4"><span className={`grid h-16 w-16 shrink-0 place-items-center rounded-full text-white ${iconMapColor[type]}`}><Icon size={31} strokeWidth={2.2} /></span><span className="h-20 w-px shrink-0 bg-neutral-200/80" /><div className="min-w-0 flex-1"><h2 className="pr-9 font-heading text-lg font-bold leading-tight text-primary-900 sm:text-xl">{title}</h2><p className="mt-1 text-sm leading-relaxed text-neutral-600">{description}</p></div><span className="absolute right-4 top-5 grid h-10 w-10 place-items-center rounded-full bg-primary-600 text-white"><ChevronRight size={22} /></span></div><div className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-gradient px-4 py-3 text-sm font-bold text-white shadow-md">{actionLabel}{type === 'ticket' ? <FileText size={18} /> : <ArrowUpRight size={18} />}</div></>
  const className = `relative rounded-3xl border p-4 shadow-[0_4px_18px_rgba(0,87,255,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,87,255,0.12)] sm:p-5 ${tintMap[type]}`
  if (url) return <a href={url} target="_blank" rel="noopener noreferrer" className={`block ${className}`}>{content}</a>
  return <button type="button" onClick={onClick} className={`block w-full text-left ${className}`}>{content}</button>
}
