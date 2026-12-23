/* eslint-disable react/prop-types */
import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function SideDrawer({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  if (!open) return null

  const maxWidth = wide ? 'md:max-w-[560px] xl:max-w-[640px]' : 'md:max-w-[480px]'

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-neutral-900/40"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex h-[100dvh] w-full flex-col bg-white shadow-2xl ${maxWidth}`}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4">
          <h2 className="min-w-0 truncate font-heading text-lg font-bold text-neutral-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-5 text-sm text-neutral-600">
          <div className="min-w-0">{children}</div>
        </div>
        {footer && (
          <div className="shrink-0 border-t border-neutral-100 bg-white p-4">
            {footer}
          </div>
        )}
      </aside>
    </div>
  )
}
