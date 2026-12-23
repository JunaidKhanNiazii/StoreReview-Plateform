/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react'
import { Expand, Image as ImageIcon } from 'lucide-react'
import taskApi from '../../api/task.api.js'

export default function ImageTask({ task, requirements, sessionId, onComplete, onError }) {
  const [visibleSeconds, setVisibleSeconds] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const completedRef = useRef(false)
  const visibleRef = useRef(true)

  useEffect(() => {
    const onVisibility = () => { visibleRef.current = document.visibilityState === 'visible' }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      if (visibleRef.current) setVisibleSeconds((seconds) => seconds + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (visibleSeconds < requirements.minViewSeconds || completedRef.current) return
    completedRef.current = true
    taskApi.reportProgress(sessionId, { kind: 'image', visibleSeconds }).then(() => taskApi.completeStep(sessionId, 'image_viewed')).then(onComplete).catch((error) => { completedRef.current = false; onError(error) })
  }, [onComplete, onError, requirements.minViewSeconds, sessionId, visibleSeconds])

  const remaining = Math.max(0, requirements.minViewSeconds - visibleSeconds)
  const image = task.imageUrls?.[0]
  return <div className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><div className="relative flex min-h-56 items-center justify-center overflow-hidden rounded-2xl bg-primary-50">{image ? <img src={image} alt="Task material" onClick={() => setZoomed(true)} className="max-h-80 w-full cursor-zoom-in object-contain" /> : <div className="flex flex-col items-center gap-2 text-primary-400"><ImageIcon size={46} /><span className="text-sm">Store image material</span></div>}{image && <button type="button" onClick={() => setZoomed(true)} aria-label="Zoom image" className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-primary-700 shadow"><Expand size={18} /></button>}</div><p className="mt-4 text-center text-sm font-semibold text-primary-700">{remaining ? `Please view for ${remaining} more seconds` : 'Image viewed'}</p>{zoomed && image && <button type="button" onClick={() => setZoomed(false)} aria-label="Close zoomed image" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"><img src={image} alt="Task material enlarged" className="max-h-full max-w-full object-contain" /></button>}</div>
}
