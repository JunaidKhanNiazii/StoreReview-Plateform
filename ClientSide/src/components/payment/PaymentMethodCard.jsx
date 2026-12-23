import { Copy, Pencil } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PaymentMethodCard({ method, accountTitle, accountNumber, logo, showCopy = true, onEdit, headerAction }) {
  const copy = async (value) => {
    await navigator.clipboard.writeText(value)
    toast.success('Copied')
  }

  return <div className="rounded-3xl bg-success-50 p-3 sm:p-5"><div className="flex items-center gap-2.5 sm:gap-4"><div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white text-center shadow-sm sm:h-24 sm:w-28"><span className="font-heading text-xl font-black text-primary-700 sm:text-2xl">{logo || method?.logo || method?.name?.slice(0, 2)}</span><span className="text-[9px] font-bold lowercase text-neutral-600 sm:text-[10px]">{method?.name}</span></div><div className="h-20 w-px bg-success-200 sm:h-24" /><div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2"><div className="flex items-center justify-between gap-2"><h3 className="truncate font-heading text-lg font-bold text-primary-900 sm:text-xl">{method?.name}</h3><div className="flex shrink-0 items-center gap-2">{headerAction}{onEdit && <button type="button" onClick={onEdit} aria-label="Edit payment account" className="text-primary-700"><Pencil size={15} /></button>}</div></div><div><p className="text-[10px] text-neutral-500 sm:text-[11px]">Account Title:</p><div className="truncate rounded-lg bg-primary-100/70 px-2 py-1 text-xs font-bold text-primary-900 sm:px-2.5 sm:py-1.5 sm:text-sm">{accountTitle || 'Not added'}</div></div><div><p className="text-[10px] text-neutral-500 sm:text-[11px]">Account Number:</p><div className="flex items-center gap-1 rounded-lg bg-primary-100/70 px-2 py-1 text-xs font-bold text-primary-900 sm:px-2.5 sm:py-1.5 sm:text-sm"><span className="truncate">{accountNumber || 'Not added'}</span>{showCopy && accountNumber && <button type="button" onClick={() => copy(accountNumber)} aria-label="Copy account number" className="ml-auto shrink-0 text-primary-700"><Copy size={13} /></button>}</div></div></div></div></div>
}
