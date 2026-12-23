/* eslint-disable react/prop-types */
import { Copy, Link2, Share2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ReferralLinkCard({ link }) {
  const copy = async () => { await navigator.clipboard.writeText(link); toast.success('Copied') }
  const share = async () => { if (navigator.share) { await navigator.share({ title: 'Join StoresReviewer', text: 'Join me on StoresReviewer', url: link }); return } window.open(`https://wa.me/?text=${encodeURIComponent(link)}`, '_blank', 'noopener,noreferrer') }
  return <section className="rounded-3xl bg-primary-100/70 p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary-600 text-white"><Link2 size={27} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold text-primary-900">Your Referral Link</p><div className="mt-2 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5"><span className="min-w-0 flex-1 truncate text-xs text-neutral-600 sm:text-sm">{link}</span><button type="button" onClick={copy} aria-label="Copy referral link" className="shrink-0 text-primary-600"><Copy size={18} /></button></div></div><button type="button" onClick={share} className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary-gradient px-5 py-3 text-sm font-bold text-white shadow-md"><Share2 size={18} />Share Link</button></div></section>
}
