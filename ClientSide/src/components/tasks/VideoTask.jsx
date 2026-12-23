/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import taskApi from '../../api/task.api.js'

function timeLabel(seconds) {
  const value = Math.max(0, Math.floor(seconds))
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}

export default function VideoTask({ task, sessionId, onComplete, onError }) {
  const videoRef = useRef(null)
  const furthestRef = useRef(0)
  const lastReportRef = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [furthest, setFurthest] = useState(0)
  const [ended, setEnded] = useState(false)
  const [duration, setDuration] = useState(task.videoDuration || 1)
  const [now, setNow] = useState(0)

  useEffect(() => {
    const onVisibility = () => { if (document.visibilityState === 'hidden') videoRef.current?.pause() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const onTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return
    const next = Math.max(furthestRef.current, video.currentTime)
    furthestRef.current = next
    setFurthest(next)
    setNow(video.currentTime)
    if (next - lastReportRef.current >= 5) {
      lastReportRef.current = next
      taskApi.reportProgress(sessionId, { kind: 'video', watchedSeconds: next }).catch(onError)
    }
  }

  const onEnded = async () => {
    setEnded(true)
    setPlaying(false)
    try {
      await taskApi.reportProgress(sessionId, { kind: 'video', watchedSeconds: furthestRef.current })
      await taskApi.completeStep(sessionId, 'video_watched')
      onComplete()
    } catch (error) { onError(error) }
  }

  const onSeeking = () => {
    const video = videoRef.current
    if (video && video.currentTime > furthestRef.current + 0.5) video.currentTime = furthestRef.current
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) { video.play(); setPlaying(true) } else { video.pause(); setPlaying(false) }
  }

  return <div className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><video ref={videoRef} src={task.videoUrl} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || duration)} onTimeUpdate={onTimeUpdate} onSeeking={onSeeking} onEnded={onEnded} onContextMenu={(event) => event.preventDefault()} controls={false} playsInline className="aspect-video w-full rounded-2xl bg-black" /><div className="mt-3 flex items-center gap-3"><button type="button" onClick={togglePlay} aria-label={playing ? 'Pause video' : 'Play video'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-700 text-white">{playing ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}</button><div className="min-w-0 flex-1"><div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full bg-primary-600 transition-[width]" style={{ width: `${Math.min(100, (furthest / duration) * 100)}%` }} /></div><div className="mt-1 flex justify-between text-xs text-neutral-500"><span>Watched {Math.floor(Math.min(100, (furthest / duration) * 100))}%</span><span>{timeLabel(now)} / {timeLabel(duration)}</span></div></div></div>{ended && furthest < duration * 0.95 && <p className="mt-3 text-center text-sm font-semibold text-warning-700">Please watch at least 95% of the video.</p>}</div>
}
