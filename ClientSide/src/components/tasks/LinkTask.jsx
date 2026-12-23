/* eslint-disable react/prop-types */
import { ExternalLink } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import taskApi from '../../api/task.api.js'

export default function LinkTask({ task, requirements, sessionId, onComplete, onError }) {
  const [openedAt, setOpenedAt] = useState(null)
  const [remaining, setRemaining] = useState(0)
  const [message, setMessage] = useState('')
  const completedRef = useRef(false)

  useEffect(() => {
    const onVisibility = async () => {
      if (document.visibilityState !== 'visible' || !openedAt || completedRef.current) return
      const elapsed = Math.floor((Date.now() - openedAt) / 1000)
      if (elapsed < requirements.minAwaySeconds) { setRemaining(requirements.minAwaySeconds - elapsed); setMessage(`Please spend at least ${requirements.minAwaySeconds} seconds on the link page`); return }
      completedRef.current = true
      try { await taskApi.completeStep(sessionId, 'link_opened'); onComplete() } catch (error) { completedRef.current = false; onError(error) }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [onComplete, onError, openedAt, requirements.minAwaySeconds, sessionId])

  useEffect(() => {
    if (!openedAt || !remaining) return undefined
    const timer = setInterval(() => { const next = Math.max(0, requirements.minAwaySeconds - Math.floor((Date.now() - openedAt) / 1000)); setRemaining(next) }, 500)
    return () => clearInterval(timer)
  }, [openedAt, remaining, requirements.minAwaySeconds])

  const openLink = async () => {
    try {
      const result = await taskApi.openLink(sessionId)
      const opened = Date.parse(result.serverOpenedAt)
      setOpenedAt(opened)
      setRemaining(requirements.minAwaySeconds)
      setMessage('After visiting the link, come back to this page to continue.')
      window.open(result.url, '_blank', 'noopener,noreferrer')
    } catch (error) { onError(error) }
  }

  return <div className="rounded-3xl border border-primary-100 bg-white p-5 shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><div className="rounded-2xl bg-primary-50 p-5"><ExternalLink size={30} className="text-primary-700" /><h2 className="mt-3 font-heading text-lg font-bold text-primary-950">{task.title}</h2><p className="mt-1 text-sm text-neutral-500">Open the store page and explore it before returning here.</p></div><button type="button" onClick={openLink} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-gradient px-4 py-3 font-bold text-white"><ExternalLink size={18} /> Open Link</button>{message && <p className="mt-3 text-center text-sm font-semibold text-primary-700">{remaining ? `${message} (${remaining}s remaining)` : message}</p>}</div>
}
