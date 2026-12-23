import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose() }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKeyDown) }
  }, [open, onClose])

  if (!open) return null
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="flex max-h-[90dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"><div className="shrink-0 border-b border-neutral-100 px-4 pb-3 pt-2 sm:px-5 sm:pt-4"><div className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" /><div className="flex items-center justify-between"><h3 className="font-heading text-lg font-bold text-neutral-800">{title}</h3><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-neutral-500 transition hover:bg-neutral-200"><X size={17} /></button></div></div><div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm text-neutral-600 sm:px-5">{children}</div>{footer && <div className="shrink-0 border-t border-neutral-100 bg-white px-4 py-3 sm:px-5">{footer}</div>}</div></div>
}
