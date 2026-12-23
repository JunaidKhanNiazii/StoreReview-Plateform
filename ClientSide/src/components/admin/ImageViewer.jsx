/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import { X, ZoomIn, ZoomOut } from 'lucide-react'

export default function ImageViewer({ open, onClose, src, alt = 'Screenshot' }) {
  const [zoomed, setZoomed] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open || !src) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-neutral-900/90 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="fixed right-4 top-4 flex gap-2">
        <button
          type="button"
          onClick={() => setZoomed((value) => !value)}
          aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          className="grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-800 shadow"
        >
          {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image"
          className="grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-800 shadow"
        >
          <X size={18} />
        </button>
      </div>
      <img
        src={src}
        alt={alt}
        className={zoomed ? 'max-w-none cursor-zoom-out rounded-xl' : 'max-h-full max-w-full cursor-zoom-in rounded-xl object-contain'}
        onClick={() => setZoomed((value) => !value)}
      />
    </div>
  )
}
